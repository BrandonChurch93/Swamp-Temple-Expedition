# The sheet of the unit `escape`

This sheet gathers what the kit says of this one unit, each line with its file and heading. It adds nothing: where the sheet and a kit file differ, the kit file is the plan (`kit/05-ARCHITECTURE.md`, Folders; `AGENTS.md`, Memory). It is made again after any addendum that names the unit, and read at the start of every task on the unit and after a compaction (`kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units). It is written by a script that copies each line from its file by its number; a quoted line is the kit's own, word for word.

Gathered for the unit's owner, the builder of the far scenes (`kit/PROGRESS.md`, line 571), by the builder of the walk on Dec 9, 2026, 2:36 PM MT, from main at `d59e13445`. It changes no ownership and no folder.

A line of `kit/02-SUBJECT.md` is copied where it names the unit by its name ("escape"), by its area 9 or by one of its pictures (`S13`, `S14`), or names the settled point that names the unit by its name (SP6, SP16); a row of a table also where its cell of areas says `all` or lists the area, or its cell of pictures lists one of the pictures; the line "Cells changed" under a table one of whose rows is copied; the ruling's line of a point that is copied; the settled points SP1, SP2, SP4, SP6, SP12, SP13, SP16; and these lines, which name no unit and hold for this one as for every unit: 47, 54, 188, 220, 402, 406, 439, 502, 505, 508, 509, 512, 517, 538, 548. The entry `layout` of `settled` in the config names the unit by its name and is copied with the settled points; it is no settled point (line 517).

## The unit in the config

`config/showcase.json`, `units.escape` (without `build`, the build's own numbers):

```json
{
  "name": "The escape",
  "area": "9",
  "lookSample": false,
  "what": "the way back out as the temple floods and sinks: torrents and falling blocks in the hall of roots, the flooded room rising, the round door rolling shut, the wave, the boat, the last look back",
  "keys": [
    "S13",
    "S14"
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

`kit/02-SUBJECT.md`, The world and subject, line 22:

> - `walk.measured`: what `world/layout.json` gives, MEASURED from its path points at `walk.walkSpeedMps`, and at `walk.wadeSpeedMps` in water, with the layout maker's planned stops, which are choices and not measurements. The way in is 138.9 m, of which 36.2 m is waded, and takes 273 seconds (4:33): 131 seconds of walking and wading and 142 seconds of planned stops. The escape on foot is 72.6 m, of which 42.6 m is in water, and takes 95 seconds: 84 seconds of walking and wading and 11 seconds of planned stops. The stops are 2 s at the round door, 3 s getting into the boat, and the 6 s of the last look back, which is made from the boat. On foot alone the escape is 89 seconds. The whole walk on foot is 211.5 m and takes 368 seconds (6:08), without the side room and without the boat. The side room adds 8.2 m. The boat leg is 36.2 m and is not timed. This is the layout's route at walking and wading speed with the layout maker's planned stops and nothing more: it is not how long a visit is, and it is short of `walk.minPlayMinutes`. Of the 368 seconds, 215 are walking and wading and 153 are planned stops, without the side room and without the boat leg. Against `walk.minPlayMinutes`, 600 seconds, that is about 232 seconds short (MEASURED from `world/layout.json`).

`kit/02-SUBJECT.md`, The world and subject, line 35:

> - Dec 1, 2026, 3:23 PM MT, on the ending: "I wish the ending was a bit better though like the temple starts to collapse or something when you grab the idle and you have to like escape out of there." (read as: when you grab the idol)

`kit/02-SUBJECT.md`, The world and subject, line 41:

> - Consistency: one place, one evening, one way in and the same way out. A room is the same room on the way out as on the way in, with what the walker did to it still done: cut vines stay cut, a dropped log stays down, the round door stays open until the flood rolls it shut. There is one big alligator on the way in, one giant spider and one idol. The tools are the same things from the first minute to the last, and they look the same in every area. Time only goes forward: last light at the landing, the last sunlight in the heart, dusk and the first stars at the end.

## The route

`kit/02-SUBJECT.md`, The route, line 47:

> Sizes in the tables are the World Inventory's ESTIMATED ones. `world/layout.json` is ruled and final, and it wins over any size in this file (SP4). Where a number is copied from it, the text says "from `world/layout.json`". It is copied so that this file can be read; the layout stays the source.

`kit/02-SUBJECT.md`, The route, line 51:

> - The areas are in the order the walker meets them. The way in is areas 1, 2, 2a, 3, 4, 5, 6, 7 and 8, with 7a as an optional side room off 7. Area 9, the escape, runs back out through the rooms of the way in. Each area is one unit, with the id given in The units, below.

`kit/02-SUBJECT.md`, The route, line 54:

> - A picture shows a place at one moment. Where the walker does something first (cuts, brushes, lights, pries, pulls), the place starts in the state before it, and the picture shows the state after it (SP1).

`kit/02-SUBJECT.md`, The route, line 61:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 2 | The boardwalk | 01, 02 | Width ESTIMATED 1.4 m. Length UNKNOWN (not settled): only the first ESTIMATED 12 m and the last ESTIMATED 3 m are pictured. Open to the sky. Settled (SP4), from `world/layout.json`: the boardwalk is 21 m long in all: 1.2 m wide for the first 6.4 m, and 1.4 m wide from the first bend to the break. The ESTIMATED 1.4 m is that second run. | A plank walk over black water, winding between giant trunks, ending at a break with open water beyond. Mossy grey planks, bracket fungi, a fallen branch across the deck, thick hanging vines, hanging moss. The vine curtain is not pictured. | Cut vines fall and float. Alligator (outline: glides past just below the broken end; inventory: picture has eye bumps and a faint wake ESTIMATED 12 m out). Planks (outline: a few hanging and floating; inventory: one standing on end, none floating). Settled (SP6): both, in that order. The alligator is first seen far off, as in the picture, then glides past the broken end just below the walker. It is never fought. | Cut the first hanging vine curtain. Walk to the broken end. A big alligator glides past just below you, its eyes shine back in your lantern, and it slides under. |

`kit/02-SUBJECT.md`, The route, line 64:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 4 | The gate | 02, 03, 04, 05, 13 | ESTIMATED 4 m deep (paved forecourt in frame), 11 m wide (temple front at its base), 5.5 m high (to the top blocks); the tree rises above that. Settled (SP4), from `world/layout.json`: the forecourt is 3.4 m deep and 11 m wide, and the door is 2.6 m across. | A paved forecourt before a stepped temple front that a giant tree has grown over, with a round stone door in a square recess. Door ESTIMATED 2.4 to 2.7 m across, socket with four keyways. Leafy vines, hanging roots, ferns, ripple-ring reliefs. | Vines on the door are hacked off and fall. Disc is fitted and turned; how far: not settled. Door rolls aside; direction and resting place: not settled. In the escape it rolls shut, leaving a gap ESTIMATED 0.5 m. A thin trickle always runs. Settled (SP7): the vines close the gate until they are cut. Settled (SP3): the socket's inner seat is made to fit the disc. | Hack the vines off the door. Fit the stone disc and turn it with both hands. The door rolls aside. |

`kit/02-SUBJECT.md`, The route, line 66:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 6 | The hall of roots | 07, 08, 13 | ESTIMATED 15 m long (12 to 15, camera to the webs, depends on the lens), 5 m wide (4 to 5.5), 6.5 m high to the vault crown (6 to 7). What is behind the webs: not settled. Settled (SP4), from `world/layout.json`: 15 m long, 5 m wide, 6.5 m high. | A long straight hall under a stepped stone vault, two holes in the roof, roots hanging like curtains, webs across the far end. Murals (outline: under moss; inventory: painted reliefs showing between roots, little moss). Square piers, pale mushrooms, wet floor. Settled (SP8): hanging roots, not moss, cover the murals. | Cut roots fall and uncover the murals. Cutting the webs makes the spider drop; it rears, strikes, flinches from lantern light, falls after three or four hits. In the escape blocks fall, water bursts through both side walls, the round door rolls shut. Ruled (the manager's call, Dec 2, 2026): the fight is at the near end of the hall, 9.6 m back from the cut webs, as `S08` has it. The round door is at the gate, not in this hall: the glare of the closing door is seen from the log run. | Cut the hanging roots to uncover the murals. Cut into the webs and the giant spider drops. It rears before each strike: step back, then hit it. Lantern light makes it flinch. Three or four good hits and it falls. |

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

`kit/02-SUBJECT.md`, The route, line 85:

> - Area 9: each room of the escape is one obstacle, with its own set-back point (How danger works). Inside, in areas 8 to 5, the light is the last daylight through the roof holes, as `S13` shows it, paler than on the way in; from the round door out it is dusk. The round door is at the gate and follows the walker, not a clock. Two alligators scatter from the wave: the big one and one more. The logs are not a trap. A log still hanging has stopped swinging and hangs dead, or lies fallen where the walker cut it down. Inside, the water rises room by room as the walker runs: the flooded room chest-deep, the hall of roots knee-deep and rising, the log run knee-deep and rising. Outside, the swamp's level holds and the temple goes down while the causeway holds (SP16). By the last look back only the crown of the tree is above the water (SP12). The water running in toward the temple carries the boat to the foot of the causeway flight, where it waits (SP13).

`kit/02-SUBJECT.md`, The route, line 86:

> - The route: the way in is 138.9 m, of which 36.2 m is waded. The escape on foot is 72.6 m, of which 42.6 m is in water. The side room, if taken, adds 8.2 m. The walker boards at point 14 of the escape's path in `world/layout.json`, "Into the boat (3 s)", 72.6 m from the idol; the points are counted from 0. The layout's `boat_from_index` is 15: the first point reached by boat. The boat leg runs from point 14 to the last point, 36.2 m. The whole walk on foot is 211.5 m. All but that sum are in `walk.measured`; what they mean is told in The world and subject.

## Mechanisms

`kit/02-SUBJECT.md`, Mechanisms, line 96:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Machete sheath | all | The walker's hand. | The machete goes in for the moments both hands are wanted, such as turning the stone disc. | Sheath on the hip | thing A |

`kit/02-SUBJECT.md`, Mechanisms, line 98:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Stone disc, socket and round door | 2a, 4, 9 | Fitting and turning the disc opens it; taking the idol closes it. | The disc is found in the shallows, carried, fitted into the socket and turned with both hands; the door rolls aside. In the escape the door rolls shut and the walker gets through the gap. Which way it rolls: not settled. | Stone disc (centre boss, ripple rings, four pits; four STATED as locked); door socket, round hole with four square keyways, ESTIMATED 0.85 m across; round door ESTIMATED 2.4 to 2.7 m across, 0.3 m thick; door frame; slot the door rolls into (not pictured). Settled (SP3): the disc is sized to be carried in two hands, as its thing sheet shows it. The socket's inner seat is made to fit the disc; the pictures' larger estimate is the carved surround. | 05, 13; thing C |

`kit/02-SUBJECT.md`, Mechanisms, line 99:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Spiked logs on ropes | 5 | Always swinging; a machete cut drops a log. A hit flashes the picture and sets the walker back to the start of the log run. Ruled (the manager's call, Dec 2, 2026): the start of the log run, for a set-back, is the sill just inside the round door, 1.0 m before the near end of the first log. | The logs swing across the corridor one after another. A cut rope drops its log to the floor. Settled (SP16): in the escape the logs hang dead or lie fallen and are not a trap. Ruled (the manager's call, Dec 2, 2026): the three logs are passed in one go, along a wall and not on the axis; 0.4 m lies between them, which is not a place to wait. What counts as passable, and what the builder may tune, is told in How danger works. Each log swings opposite to the one before it, about 3 s there and back on its 2.2 m ropes. A cut log drops, stays down and is walked round. | 3 logs with spikes; 6 ropes, 2 a log; rope fixings in the roof (not shown) | 06 |

`kit/02-SUBJECT.md`, Mechanisms, line 104:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Idol and the flood | 8, 9 | Taking the idol. | Roots are cut and the idol is lifted out. The tree groans, roots tear at the walls, water bursts in from every side and starts to rise. | Idol; the root that grips it; the tree; the chamber walls; water | 12, 12b |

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

`kit/02-SUBJECT.md`, Creatures, line 118:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Big alligator | 1 in areas 1, 2 and 2a; "alligators" (more than one) in area 9. Ruled (the manager's call, Dec 2, 2026): one on the way in (areas 1, 2 and 2a); two in the escape: the big one and one more, the two pairs of eyes of `S14`. The 3 or 4 dark shapes in the wave are logs and wreckage, not animals. | ESTIMATED 3.5 to 4 m long. This figure is loose: scenes show only eye bumps, nostrils and scute tips above the water; thing F shows it whole with nothing of known size beside it. | Areas 1, 2, 2a and 9 (scenes 01, 02, 03, 14; thing F) | Dark olive-black wet hide with rows of raised back scutes; eyes shine orange in the light. | Its wake crosses the water at the landing. Glides past just below the broken boardwalk end and slides under. Eyes shine once more in the crossing. Alligators scatter from the wave. Outline open choice: one lunge; the outline as written: seen, never fought. Settled (SP6): first seen far off, as in the picture, then it glides past the broken end just below the walker. It is never fought. |

`kit/02-SUBJECT.md`, Creatures, line 123:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Fireflies | about 20 to 25 points in scene 14 | Points of light. | Area 1 (outline; not pictured there); area 9, among the trunks (scene 14) | Yellow-green glow. Ruled (the manager's call, Dec 2, 2026): glow, not lights. Each is a small bright point that lights nothing round it, so none belongs to a light group. | Starting up at the landing. Drift among the trunks at dusk. |

`kit/02-SUBJECT.md`, Creatures, line 130:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: row Big alligator, "How it moves" (SP6); row Giant spider, "Size" (SP4). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: row Giant spider, "How it moves"; row Big alligator, "How many"; row Fireflies, "How it looks"; row Bats, "How it moves"; row Things that brush past under the water, "How it moves". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): row Bats, "How many"; row Bats, "Size"; row Bats, "Where"; row Bats, "How it looks"; row Things that brush past under the water, "How many"; row Things that brush past under the water, "Size"; row Things that brush past under the water, "How it looks". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, Creatures, line 132:

> Two creatures are units of their own, the big alligator (`alligator`) and the giant spider (`spider`). What each does, the hits it takes to fall and what it never does are in `creatures`. The alligator is a presence: it is seen, and it never touches the walker. There is one on the way in, the big one. In the escape there are two, the big one and one more, the two pairs of eyes of `S14`: they scatter from the wave in the water of the crossing as the boat passes (cue C05). The 3 or 4 dark shapes in the wave are logs and wreckage, not animals. The small life (the snake, the fish, frogs, fireflies, bats, insects, snails, the wading bird) belongs to the unit of the area it lives in. How a creature is made to move like an animal: `kit/03-METHOD.md`, The creatures.

## Things the walker holds or picks up

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 148:

| Thing | Where it is found | Picture | What it is for |
|---|---|---|---|
| Idol | Area 8: held in the roots of the tree above the altar. | Thing D; scenes 12, 12b | Taken after the roots are cut; taking it starts the flood. Carried to the end ("the idol in your hand"). Its form is kept as `S12b` shows it (`world.openArt`). |

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 153:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: row Stone disc, "What it is for" (SP3); row Journal, "What it is for" (SP9). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: row Stone disc, "What it is for". Every other cell is the World Inventory's.

## Light by area

`kit/02-SUBJECT.md`, Light by area, line 173:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 9 | Inside: daylight through the roof hole, pale gold-white, one shaft thick with spray. Outside: dusk sky, deep blue above, a red and pink band low behind the temple. | Outside: about 25 stars; yellow-green fireflies; 2 pairs of orange alligator eyes; warm orange-pink light on the inside of the boat. Ruled (the manager's call, Dec 2, 2026): the round door is at the gate. The glare at the edge of the closing door is seen from the log run, not in the hall. | Ruled (the manager's call, Dec 2, 2026, 12:27 AM MT): the boat light is the walker's lantern, in the boat with the walker and out of frame. Ruled (the manager's call, Dec 2, 2026): inside, in areas 8 to 5, the light is the last daylight through the roof holes, as `S13` shows it, paler than on the way in; its group is `openings`. From the round door out it is dusk. |

`kit/02-SUBJECT.md`, Light by area, line 175:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: area 5, "Main light" (SP10); area 6, "Main light" (SP10); area 7, "Main light" (SP10); area 7a, "Main light" (SP10). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: area 5, "Other lights"; area 5, "Notes"; area 9, "Notes"; area 9, "Other lights". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): area 5, "Notes"; area 9, "Notes"; area 9, "Other lights". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, Light by area, line 183:

> - `S14`, the boat: the warm orange-pink light on the inside of the boat is the walker's lantern, in the boat with the walker and out of frame. The walker still has it: no tool can be lost.

`kit/02-SUBJECT.md`, Light by area, line 186:

> The light of the escape is ruled (the manager's call, Dec 2, 2026). Inside, in areas 8 to 5, it is the last daylight through the roof holes, as `S13` shows it, paler than on the way in; its group is `openings`. From the round door out it is dusk (`dusk`). The round door is at the gate, so the glare at the edge of the closing door is seen from the log run and not in the hall.

`kit/02-SUBJECT.md`, Light by area, line 188:

> A room is never lit by a light that comes from nothing. Every pool of light in the tables has its thing: the sun, a hole in the roof that lets its light in, or the walker's lantern. No fire stands anywhere in this world but the lantern. How the light is made: `kit/03-METHOD.md`, Light and the carried light. The `light` diagnostic view shows it. In this project the `fires` diagnostic view shows which sun shafts are on: `fires` in `world/layout.json` holds the sun shafts, since no fire stands here (`kit/04-LOOK.md`, 9. Diagnostic views).

## Air and surface effects by area

`kit/02-SUBJECT.md`, Air and surface effects by area, line 200:

| Area id | Effects |
|---|---|
| 6 | Mist and dust in both shafts and low at the far end; floating specks and one flying insect; webs with caught leaves; wet floor, puddles and scattered leaves; in the escape spray, dust and falling grit fill the hall. |

`kit/02-SUBJECT.md`, Air and surface effects by area, line 204:

| Area id | Effects |
|---|---|
| 9 | Inside: spray, foam and brown water; dust and falling grit. Outside: white water and foam bursting up at the temple's base; blue-grey mist over the water; about 20 to 25 fireflies, about 25 stars; ripples and V wakes from the alligators and round the boat. |

## Materials

`kit/02-SUBJECT.md`, Materials, line 213:

> - Water and silt (5): Black swamp water; Brown shallow water; Brown flood water; Dusk surf and foam; Silt floor

`kit/02-SUBJECT.md`, Materials, line 220:

> The picture and the crop that show each material best are in `world/inventory.json`.

## What the walker can do

`kit/02-SUBJECT.md`, What the walker can do, line 238:

| What the walker does | With | What answers |
| --- | --- | --- |
| Cuts the roots away from the idol and takes it | The machete, then a hand | The flood starts |

`kit/02-SUBJECT.md`, What the walker can do, line 242:

> The alligator cannot be touched or fought (SP6). The snapping board of the first outline is dropped (SP11).

## How danger works

`kit/02-SUBJECT.md`, How danger works, line 260:

> - A hit by a trap or a creature, a fall, or the rising water catching the walker: the picture flashes and the walker is set back to the start of that one obstacle (`danger.setBack`, `danger.flashSeconds`). A few seconds lost, nothing more (the outline).

`kit/02-SUBJECT.md`, How danger works, line 261:

> - Most danger is the place answering what the walker did (the outline). Taking the idol starts the flood.

`kit/02-SUBJECT.md`, How danger works, line 269:

| Obstacle | What gets the walker | The walker is set back to |
| --- | --- | --- |
| The escape, in the heart (area 9) | The rising water | The altar, idol in hand: [-0.1, -1.0, -45.9]. The water starts again from the burst |

`kit/02-SUBJECT.md`, How danger works, line 270:

| Obstacle | What gets the walker | The walker is set back to |
| --- | --- | --- |
| The escape, in the flooded room (area 9) | The rising water | The far door of the flooded room, where the walker came into it: [0, -2.2, -38.95]. The water is chest-deep again and climbing |

`kit/02-SUBJECT.md`, How danger works, line 271:

| Obstacle | What gets the walker | The walker is set back to |
| --- | --- | --- |
| The escape, in the hall of roots (area 9) | The rising water | The top of the flooded room stair: [0, 0, -28.6]. The water is knee-deep again and rising |

`kit/02-SUBJECT.md`, How danger works, line 272:

| Obstacle | What gets the walker | The walker is set back to |
| --- | --- | --- |
| The escape, in the log run (area 9) | The rising water | The log run's door from the hall: [0, 0, -13.0]. The water is knee-deep again and rising |

`kit/02-SUBJECT.md`, How danger works, line 274:

> The seven set-back points are from `world/layout.json`. The point of the hall of roots in the escape, [0, 0, -28.6], is the layout's own, the top of the flooded room stair. It stands in the doorway, 0.6 m before the hall's own box in `world/layout.json` (the hall is z -28.0 to -13.0; the flooded room's door from the hall is at z -28.6), as the logs' point stands on the gate's sill, 0.4 m outside the log run's box. The room a walker is in for the escape is the one the state keeps, the room furthest toward the way out that he has come into, not the one a point happens to lie in (the manager's call, Dec 2, 2026). A room counts as come into when the walker passes its point going out: where a point and a doorway are not on one line, as at the hall of roots, the point rules. The short form of the escape's cause, where one line names it: the rising water in the escape (each room is one obstacle: the heart, the flooded room, the hall of roots and the log run, each with its point in `world/layout.json`).

`kit/02-SUBJECT.md`, How danger works, line 290:

> - In the escape the logs are not a trap: they hang dead or lie fallen (SP16).

`kit/02-SUBJECT.md`, How danger works, line 294:

> The alligator is never a danger: it never gets the walker (SP6). The crossing's only set-back is that fall. `world/layout.json` calls the obstacle "The crossing (the alligator; falling in off the path)"; that is a name, not a rule (the manager's call, Dec 1, 2026).

`kit/02-SUBJECT.md`, How danger works, line 298:

> Each set-back has its sound, and so has the return. `danger.causes` names the cue of each cause (`cue`), and `danger.returnCue` names the cue of the return. The cues are in `sound/cues.json` (`kit/12-SOUND.md`, 3. The list). Here: a fall off the broken end, U04; a swinging log, U03; the spider's strike, U03; the rising water in each of the four rooms of the escape, U04; the return, U05.

`kit/02-SUBJECT.md`, How danger works, line 303:

> - In the escape each room is one obstacle, with the point the table gives: the heart, the flooded room, the hall of roots and the log run. After a set-back the room's water starts again from its level (the manager's ruling, Dec 2, 2026; the same rule is in `danger.note`).

`kit/02-SUBJECT.md`, How danger works, line 304:

> - A set-back in the escape puts the room of his set-back point back as it stood when the walker came into it on the way out: its water at that level, and what falls or breaks there standing again, to fall again as he goes (the manager's call, Dec 2, 2026).

`kit/02-SUBJECT.md`, How danger works, line 306:

> - His set-back point is that of the room furthest toward the way out that he has come into. A room counts as come into when he passes its point going out (the line through the point, across the way): it is set as he passes that room's point going out, and it never moves back. At the start of the escape the room is the first one, the heart. Where he stands when he is caught does not change it: a walker who turns back through a doorway and is caught behind it is set back to the point of the room he turned back from. So in the escape the obstacle of the general rule is the room of his set-back point, wherever the water catches him (the manager's call, Dec 2, 2026).

`kit/02-SUBJECT.md`, How danger works, line 309:

> - `world/layout.json`, area 9, `water.caught`, says: "A walker who keeps moving at this file's speeds is never caught." That sentence is true under the rule above and is not the limit: the rule above is the one to build (the manager's call, Dec 2, 2026).

`kit/02-SUBJECT.md`, How danger works, line 310:

> - The round door follows the walker, not a clock. It rolls as he comes down the log run, is down to its last gap, about 0.5 m at x -1.5 to -1.0, as he reaches it, and shuts behind him once he is through. It never opens again and never shuts him in. What catches a walker who stops in the log run is the water. The last gap stays at least 0.1 m wider than `walk.bodyWidthM` until he is through. Its middle, x -1.25, lies in line with the corridor's wall: the walker steps to the side in the 0.7 m between the end of the corridor's walls (z -1.0) and the door (z -0.3). A walker who keeps heading for the gap gets through: the jamb and the door's edge may turn him, and neither stops him. The 0.5 m is the layout's figure. If a scripted walker comes to a stop there, the builder holds the door further open for the walker, up to 0.8 m (the door's edge no further than x -0.7), and logs the gap. The door still shuts behind him. The test (`npm run walk`, with the escape's lists): scripted walkers reach the end of the corridor's walls (z -1.0) at places 0.1 m apart across its width and, from there, head for the middle of the gap; every one gets through, and none comes to a stop. Whether a person on a headset gets through at the first try is UNKNOWN until one is used (the Quest stage). The layout's path point there, [-1.2, 0, 0], marks the gap and is not a rail. A builder who widens the body widens the gap with it and logs both (the manager's call, Dec 2, 2026).

`kit/02-SUBJECT.md`, How danger works, line 311:

> - Nothing that falls in the escape lands on the walker: not a block from the roof, not a root, not a log. The builder sets where and when each falls, beside the way and never on it, keeps the way passable, and logs it. A torrent through a wall may hit the walker and push; it does not set him back.

`kit/02-SUBJECT.md`, How danger works, line 314:

> - The tools come back with the walker: after a set-back each tool is in the hand or on the place where it rides. After any set-back in the escape the idol is in the walker's hand, wherever it was (the manager's call, Dec 2, 2026).

## The pick-up messages

`kit/02-SUBJECT.md`, The pick-up messages, line 328:

> - A thing that cannot be reached comes back at its `returnsTo` after `messages.returnSeconds`, with no message, so nobody is stuck (`messages.items`, `messages.neededLater`). It gets no dropped words, and words already showing for it go at once. A thing cannot be reached when it rests where the walker's hand cannot get to it from the floor he is allowed on. The known places (`messages.unreachable`): in the deep pool of the flooded room past its kerb, in the water beside the boardwalk or the causeway away from the path, behind a shut door, under the water of the escape. They are the known ones, not the whole rule (the manager's call, Dec 2, 2026). The crossing is not such a place: it is waist-deep, and a tool dropped there is within reach (the manager's call, Dec 1, 2026).

`kit/02-SUBJECT.md`, The pick-up messages, line 329:

> - In the escape a thing that has gone under the rising water counts as out of reach whatever the depth: nobody is asked to stop and feel for it. A thing left where the walker can no longer go (behind the round door once it has shut, or on the stone once the boat has left) is out of reach by the rule itself (the manager's call, Dec 2, 2026).

`kit/02-SUBJECT.md`, The pick-up messages, line 330:

> - Where each thing comes back: the machete to the sheath on the hip; the lantern to the hook on the belt; the stone disc on the ground in front of the walker, within reach, since it is carried before any water rises; the idol to the walker's hand: the hand that held it, or the other if that one is full. The idol is carried only in the escape, where a walker who stops to pick a thing up is caught (the manager's call, Dec 2, 2026).

## The app

`kit/02-SUBJECT.md`, Performance and audio in the app, line 376:

> - Comfort: the horizon never moves. Nothing shakes the walker's view: the flood shakes things in the world, not the view (the planner's call, Dec 1, 2026). The only flash of the whole view is the set-back's.

## The units

`kit/02-SUBJECT.md`, The units, line 396:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `escape` | The escape | 9 | Phase 4 | The same rooms flooding and breaking up, the door rolling shut, and the temple sinking seen from the boat | `S13`, `S14` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 397:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `alligator` | The alligator | 1, 2, 2a, 9 | Phase 4 | The alligator wherever it is seen: far off, passing the broken end, its eye-shine in the crossing, scattering from the wave | `S02`, `T-F` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 399:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `hands` | In your hands | all | Phase 4 | The walker's two hands, the machete, the lantern, the sheath and the belt hook, every grip, the stone disc and the idol in the hand, and the pick-up messages | `T-A`, `T-B` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 402:

> - The fixed stills and the clip of every unit: `kit/07-QUALITY-BAR.md`, Judged views. Every unit has a test view, `<unit>.test` in `views`. The look-sample unit also has `boardwalk.look`, at the camera of `LOOK`, beside `LOOK`. The units `roots`, `spider` and `escape` also have a walker's still each (`roots.walker`, `spider.walker`, `escape.walker`); Framing checks tells why.

`kit/02-SUBJECT.md`, The units, line 406:

> - A place is never a stand-in in anything Brandon is asked to judge (`AGENTS.md`, What matters most).

## Views no picture shows

`kit/02-SUBJECT.md`, Views no picture shows, line 428:

| Area id | Views missing |
|---|---|
| 9 | 20: the flooded room chest-deep during the escape |

`kit/02-SUBJECT.md`, Views no picture shows, line 431:

| Area id | Views missing |
|---|---|
| 8, 9 | 23: the idol free of the roots from the front, the back and below, and in the walker's hand at arm's length; 24: the roots after the idol is taken, and the heart as the flood starts |

`kit/02-SUBJECT.md`, Views no picture shows, line 432:

| Area id | Views missing |
|---|---|
| 9 | 25: the gap of the closing door as the walker goes through it, and the forecourt outside during the escape; 26: the causeway during the escape with the temple sinking behind, and the boat where it waits |

`kit/02-SUBJECT.md`, Views no picture shows, line 433:

| Area id | Views missing |
|---|---|
| 9 | 27: the last look back: only the crown of the tree above the water, with the idol in the hand |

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

`kit/02-SUBJECT.md`, Views no picture shows, line 439:

> Before it builds one of these views, the builder makes a working picture for it, in the look of the keys, and logs it (`kit/06-ASSETS.md`, Generated and working pictures). A working picture guides the build. It is never a critic target and never shown to Brandon as approved.

## Points the pictures do not settle

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 447:

> 5. Where the round door sits: the outline order is gate, log run, hall; scene 13 shows the door at the end of the hall of roots.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 448:

> 6. Whether the escape passes through the log run: the outline lists areas 7, 6 and 4.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 449:

> 7. The boat's bow: square in scene 01, pointed in scene 14.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 460:

> 18. Whether the dark shapes in the wave in scene 14 are alligators or logs.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 471:

> - Point 5: the round door is at the gate, and the temple inside is one straight line. Picture `S13` stands for the look of the collapse, not for where the door is (the Final Picture Set's note on picture 13). The picture shows the door at the end of the hall; the door is at the gate, behind that camera, and the glare of the closing door is seen from the log run (`world/layout.json`).

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 472:

> - Point 6: the escape passes through the log run. The logs hang dead or lie fallen and are not a trap (SP16).

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 475:

> - Point 12: the flood lifts the boat off its mooring, and the water running in toward the temple carries it to the foot of the causeway flight, where it waits (SP13).

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 479:

> - Point 19: the orange light is the walker's lantern (SP10, and the Final Picture Set's note on picture 07). The small orange glow low on the left wall of `S06` and the warm light inside the boat in `S14` are ruled too; both are told under the Light by area table.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 480:

> - Points 21 and 22: from `world/layout.json`, the way in is 138.9 m, the escape on foot is 72.6 m, and the side room adds 8.2 m. A longer route is never a fault, and nothing is shortened to fit the film.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 481:

> - Point 18: closed. The 3 or 4 dark shapes in the wave are logs and wreckage, not animals. Two alligators scatter there: the big one and one more, the two pairs of eyes of `S14` (the manager's call, Dec 2, 2026).

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 482:

> - Points 7, 16, 17 and 20 have no ruling.

## Pieces

`kit/02-SUBJECT.md`, Pieces, line 494:

> Reused: 45 (Giant trunks with buttressed bases, Hanging moss strands, Dock and mooring posts - and old posts in the water, Deck planks, Duckweed patches, Pale roots under the surface, Sunken planks, Thick hanging vines, Leafy vines on the door, Bracket fungi, Pale mushrooms, Carved heads on plinths - root-wrapped type and disc-and-fringe type, Fallen heads, Plinths carved with ripple rings, Kerb stones, Paving slabs, Wall blocks, Wall piers, Ripple-ring reliefs on walls, Top blocks of the temple, Sill slabs under the door, Wall heads in the flooded room, Pull rings, Thin hanging roots, Roots on floors and over stone, Holes that let daylight in, Spiked logs, Log ropes, Cobweb clusters, Ferns, Orchid blooms, Fallen pieces carved with ripple rings, Stepping slabs in front of the altar, Fallen leaves, Broken wood on the floor, Food cans, Gold coins and rings, Water weed tufts, Small fish, Snails, Fireflies, Stars, Alligators, Falling blocks, Torrents through the hall walls)

## Framing checks

`kit/02-SUBJECT.md`, Framing checks, line 502:

> - Every unit's test view (`<unit>.test` in `views`) is the camera of its first scene picture as `world/layout.json` gives it: the same place, direction and field of view. For `escape` that is `S13`; `S14` is judged by its compare still. Two test views are not a picture's camera: `alligator.test` and `hands.test`, both told below. The `world` command fails if a view and the layout disagree.

`kit/02-SUBJECT.md`, Framing checks, line 503:

> - The look-sample unit's second view, `boardwalk.look`, is the camera of `LOOK` as `world/layout.json` gives it. Its still sits beside `LOOK`. It is taken at the same tick as `boardwalk.test`. One tick fixes the state of the world for both stills (the manager's call, Dec 2, 2026). Here: the vine curtain (z 44.5) is cut and its pieces lie on the planks. The tick lies within the walker's 8 s stop at the broken end (z 40.6; the deck ends at z 40): the alligator, on its line, has passed the deck's end and glides off to the right of the deck. The builder picks the tick, through both cameras, at which most of the alligator shows from the camera of `LOOK`. From neither camera is the alligator's line whole. Why near: his words of Dec 1, 2026, 3:23 PM MT, and his look pick both have it near (SP6). The builder checks this in the scene and logs what it finds. The walker's hands and tools are not drawn in the two stills. The carried light is placed for each still at that still's own camera: where it rides on a walker standing at the camera's place in plan. The builder records the tick and the place of the light in `kit/PROGRESS.md` under "Decisions made by the Builder". A still's take need not be the film's take.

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

`views["escape.test"]`:

```json
{
  "unit": "escape",
  "camera": "world/layout.json, the camera of S13",
  "beside": "S13",
  "state": {
    "preset": "escape",
    "tick": 900,
    "note": "RULED by addendum 023, rules 5 and 10, in force Dec 15, 2026, 10:37 PM MT: this view and the walker's still of its pair (views.escape.walker.state) stand at the preset `escape`, tick 900, the two at one state and one tick, and are trials no longer. The world is made anew from the preset with the config's seed and no inputs. The camera is the layout's, at y 0.275 over the hall's floor (y 0; the 0.28 m of kit/02-SUBJECT.md, line 509, is that number to two decimals), and is not moved, so the judged state is one where the water stands under it. MEASURED at commit 35551741c (addendum 023, rule 5, of Dec 15, 2026): at tick 900 the water's top in the hall stands at y 0.197248, which is 0.077752 m under the camera; it comes over the hall's floor first at tick 773; it stands under the camera through tick 950, at or over it from tick 951. So a state of this pair at this preset has a tick under 951. Two known limits of the state, which are not faults: the walker of the state stands at the altar, not in the hall; and the block of the hall hangs in the roof, since it falls only as the walker runs the hall, so no state without inputs has it in the air. Whether the pair is owed another state is a question for the quality round at the end (addendum 023, F3). No tick of a take with inputs is named and no key is added. To be checked beside its picture (S13). Reworded Dec 16, 2026, by the lead's mail TX-43 of 11:17:34 AM MT, the step of F1 of that addendum. HISTORY, kept from the note as it stood; its measures are of Dec 4, 2026 and were not measured again at the reword: the build's own reading was the unit as the walker first comes to it, the preset `setback.escape.hallDoor` at tick 0, the state and the tick the walker's still of its pair then had (the lead's note n2205 of Dec 4, 2026, 1:08 AM MT, points 1 and 2; added Dec 4, 2026, 1:13 AM MT). At that set-back point the water's top stood at y 0.5, which is 0.225 m over this camera (y 0.275): the camera was under the water. The preset `escape` at tick 900 stood in its place, in both views of the pair, as a trial from Dec 4, 2026, 2:35 AM MT (the lead's note n2260 of 2:11 AM MT, point 1), kept as a trial by the lead's note n2300 of Dec 4, 2026, 2:51 AM MT (B) until the manager's word on kit/02-SUBJECT.md, lines 85 and 509 (written 2:53 AM MT). That word is the lead's call since Dec 4, 2026, 12:49 PM MT (addendum 016), and addendum 023 is it. The note of Dec 4 measured the water's top at the hall's floor (y 0) at tick 773, at y 0.197 at tick 900 and at this camera's height at tick 950; the measure of rule 5 above stands in its place. It also named a third limit, that the escape's rows hold no torrents: that holds no longer and is struck, since the torrents of the hall stand in the scene from the escape's first state on (addendum 023, rule 5)."
  },
  "note": "A low view: the camera stands 0.28 m over the floor, more than 1 m below walk.eyeHeightM. Its still is judged by R1 only; escape.walker is judged by every other critic."
}
```

`views["escape.walker"]`:

```json
{
  "unit": "escape",
  "camera": "the place in plan, the heading, the state and the tick of escape.test, raised to walk.eyeHeightM over the floor, level",
  "fovDegrees": "formats.captureFovDegrees",
  "tier": "film",
  "format": "formats.sceneStill",
  "beside": "none",
  "state": {
    "preset": "escape",
    "tick": 900,
    "note": "RULED by addendum 023, rules 5 and 10, in force Dec 15, 2026, 10:37 PM MT: this view stands at the preset `escape`, tick 900, the same state and the same tick as escape.test of its pair, and is a trial no longer. The world is made anew from the preset, with the config's seed and no inputs, at this tick. Why this state, the measures of the water and the two known limits of the state are told in the note of escape.test's state. In this state the walker of the state stands at the altar, not at the door of the root hall. Reworded Dec 16, 2026, by the lead's mail TX-43 of 11:17:34 AM MT, the step of F1 of that addendum. HISTORY, kept from the note as it stood; its ticks are of Dec 4, 2026 and were not measured again at the reword: engine_builder proposed, on the lead's note n2160, point 1b (Dec 4, 2026, 12:30 AM MT), the set-back point of the escape at the door of the root hall (the preset `setback.escape.hallDoor`, tick 0): the idol is in the walker's hand, the tools ride, and the water rises behind him, so the hall shows as it is on the way out; escape.test named no state of its own then. The preset `escape` at tick 900 stood in its place as a trial from Dec 4, 2026, 2:35 AM MT (the lead's note n2260 of 2:11 AM MT, point 1), kept as a trial for both views of the pair by the lead's note n2300 of Dec 4, 2026, 2:51 AM MT (B) (written 2:53 AM MT). In the performer's whole take of that day the escape began at tick 32413 (MEASURED Dec 4, 2026 from out/work/walk/whole.inputs.take.json, the take of his newer list with batch 20 on main, 3:32 AM MT; 33123 in the take before it; the lead's note n2300, D); UNKNOWN: the tick at which he reaches that door."
  },
  "place": {
    "ofView": "escape.test",
    "note": "The place in plan and the heading of the camera of escape.test, read by code from world/layout.json (src/build/view-cameras.ts): a walker stands there, at walk.eyeHeightM over the floor, and looks straight ahead. Proposed by engine_builder on the lead's note n2160, point 1b (Dec 4, 2026, 12:30 AM MT): it stands unless the lead's next note overrules it."
  },
  "lookTargets": [
    "S13",
    "S14"
  ],
  "note": "The walker's still of a low view. It stands at no picture's camera: lookTargets names the unit's pictures, the first of them the picture the unit's test view sits beside, read for the look of the place and of the thing in it, not for the camera. Every critic but R1 judges it; R3's crops and the texels measure read it in place of the test still. It is for the critics and is not added to a review stop."
}
```

## Its keys

`config/showcase.json`, `units.escape.keys`: `S13`, `S14`. `units.escape.pending`: []. `keysPending`: {}.

`keys.S13`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - SR3 13 Escape Inside - 2720x1530.png",
  "now": "references/drafts/scene-round-3/Swamp Temple Expedition - SR3 13 Escape Inside - 2720x1530.png",
  "sha256": "a7f6f2ec30091380920138836b293c88c05033b48f7c1adf7089fef3b9e67726",
  "shows": "The escape, inside: the hall of roots coming down: torrents through the walls, falling blocks, the round door",
  "units": [
    "escape"
  ],
  "note": "Changed in round 3. Stands for the look of the collapse, not for where the round door is (the door is at the gate)."
}
```

`keys.S14`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - SR3 14 Escape Outside - 2720x1530.png",
  "now": "references/drafts/scene-round-3/Swamp Temple Expedition - SR3 14 Escape Outside - 2720x1530.png",
  "sha256": "aff2e42cc31594bbea96ae79d9f3e16160890b26e584f133d162e64b681d415a",
  "shows": "The escape, outside: the view from the boat: the temple front sinking, the wave, trunks in silhouette at dusk",
  "units": [
    "escape"
  ],
  "note": "Changed in round 3. The warm light in the boat is the walker's lantern (the manager's call, Dec 2)."
}
```

## Its settled points

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 521:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP1 | Pictures show a place at one moment. Where the outline has the walker do something first (cut, brush, light, pry, pull), the place starts in the state before it, and the picture shows the state after it. | The outline, which has the walker do these things. Both projects. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 522:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP2 | Danger: no health bar, no score, no game over. A hit by a trap or a creature, a fall, or the rising water catching the walker: the picture flashes and the walker is set back to the start of that one obstacle. | The outline, "How danger works", and his words of Dec 1, 2026, 3:23 PM MT: "it's not a video game. It's like an actual experience." Both projects. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 524:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP4 | Sizes: `world/layout.json` wins over an ESTIMATED size read off a picture. | No picture holds a thing of measured size (the World Inventory). Both projects. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 526:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP6 | The alligator is first seen far off, as in the picture, then glides past the broken end just below the walker. It is never fought. | His words of Dec 1, 2026, 3:23 PM MT: "a big alligator swimming by you". The picture shows it far off. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 532:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP12 | The last look back: the picture shows the flood part-way. The film ends with only the tree crown above water, as the outline says. | The outline. How far the temple has sunk is a matter of timing, not of look. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 533:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP13 | The boat: the flood lifts it off its mooring and carries it to the causeway, where the walker reaches it. | The outline has the boat waiting at the causeway. How it gets there was the planner's call (Dec 1, 2026), and the manager's ruling of Dec 1, 2026, 11:18 PM MT, keeps it: the water running in toward the temple carries it to the foot of the causeway flight. |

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

`config/showcase.json`, `settled`, `SP2`:

```json
{
  "id": "SP2",
  "point": "Danger: no health bar, no score, no game over. A hit by a trap or a creature, a fall, or the rising water catching the walker: the picture flashes and the walker is set back to the start of that one obstacle.",
  "from": "the manager's ruling (Dec 1, 2026); follows the outline (How danger works) and his words of Dec 1, 2026, 3:23 PM MT: \"it doesn't have to be everywhere it's not a video game. It's like an actual experience. Could be just one or two offs.\""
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

`config/showcase.json`, `settled`, `SP12`:

```json
{
  "id": "SP12",
  "point": "The last look back: the picture shows the flood part-way. The film ends with only the tree crown above water, as the outline says.",
  "from": "the manager's ruling (Dec 1, 2026); follows the outline (area 9); rests on S14, a key of the final picture set (keysPendingWords)"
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

`config/showcase.json`, `settled`, `SP16`:

```json
{
  "id": "SP16",
  "point": "The escape: in the log run the logs hang dead or lie fallen and are not a trap. Inside, the water rises room by room. Outside, the swamp's level holds and the temple goes down while the causeway holds.",
  "from": "the manager's ruling (Dec 1, 2026); on the World Layout, the same ruling as SP15"
}
```

`config/showcase.json`, `settled`, `layout`:

```json
{
  "id": "layout",
  "point": "Ruled with the World Layout and carried by world/layout.json: the heart is round, 10 m across; the temple inside is one straight line; one tree with two trunks; the route's lengths. Nothing is shortened to fit the film. The layout is final, sha256 1f699fd336d97f272fd7e03721def2e6fea1c7ebc5d73abc02c2c95f105f3961 (the stone disc's size, addendum 016, Dec 6, 2026, 4:21 AM MT: the disc in the shallows by the steps 0.40 m across and 0.10 m thick, its middle 0.01 m lower, nothing else changed; before it the ninth pass, addendum 014, Dec 3, 2026, 8:27 PM MT: in the hall of roots the fire of the gap high in the right wall set at the void of the same name, its bright patch about 0.9 m long near (0.35, 0, -16.95), the slot over it no opening, the box of the roots over the floor a start by its note, no box, path point, line or camera changed; before it the eighth pass, addendum 012, Dec 3, 2026, 6:31 PM MT: the fallen branch laid where S02 has it, 1.13 m long on the deck at the broken end, no path point, line or camera changed; before it the seventh pass, addendum 009, Dec 3, 2026, 2:38 PM MT: the wave re-laid from z 0.0 on the picture's order, webs 5.0 m wide, three flooded-room path points clear of walls and carved heads, landing arrival out to z 90 with boat and wake lines, no one-decimal walk figure changed; before it the sixth pass, addendum 008, Dec 3, 2026, 5:40 AM MT: lines and solids outside the temple re-laid clear of one another, the way in 138.8 m where it read 138.9 m, no time of the walk changed; before it the fifth pass, 1:20 AM MT, Dec 2, 2026, patched to 1:33 AM MT: the spider fight at the near end of the hall, the three logs passed in one go with their set-back point on the sill, the escape as four obstacles, two alligators in the escape, and the way in 138.9 m), with nine differences.",
  "from": "the manager's ruling (Dec 1, 2026); the rulings on the World Layout; the fifth pass is the manager's ruling (Dec 2, 2026); the sixth pass is the manager's (addendum 008, Dec 3, 2026); the seventh pass is the manager's (addendum 009, Dec 3, 2026); the eighth pass is the manager's (addendum 012, Dec 3, 2026); the ninth pass is the manager's (addendum 014, Dec 3, 2026); the stone disc's size is the lead's (addendum 016, Dec 6, 2026)"
}
```

## Settled differences and rejected directions

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 517:

> Settled differences: SP1 to SP16 and the layout entry, in `settled` in the config, each with where it comes from. The entry whose id is `layout` is not a settled point: it records the layout's rulings and its sha256. On these the kit beats the picture. They are the manager's rulings, each following Brandon's words or the outline, and Brandon's word changes any of them. The points that rest on a picture rest on a key of the final picture set (`keysPendingWords`): SP3, SP6, SP7, SP8, SP10, SP12 and SP14. See `kit/06-ASSETS.md`, Settled differences.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 538:

> The World Layout is ruled and final. Its rulings are layout calls. None changes the story, a room's purpose or a creature. Beside the settled points, `world/layout.json` carries these, its fifth pass included (the manager's call, Dec 2, 2026):

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 546:

> - One set-back point for each room of the escape.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 548:

> Differences the layout leaves against the pictures. On each, the picture is a target for the look and not for the thing named. `world/layout.json` lists all nine under `differences`, and it wins over this list:

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 553:

> - `S13`: the height of the camera, and where the round door is. The picture shows the round door at the end of the hall. The door is at the gate, behind this camera, and the glare of the closing door is seen from the log run.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 557:

> - `S14`: the camera's place, and the causeway, which holds above the water (SP16).

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 567:

> - A picture that reads as a polished digital painting, a game render or concept art (Look Round 1 picture A as it was; Scene Round 1 pictures 09, 13 and 14, remade in Scene Rounds 2 and 3): even glow everywhere, a wall of heavy green light shafts, fireflies sprinkled evenly.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 574:

> - In the collapse: white or blue water, clean cube blocks, blocks that hang still, a slit through the middle of the round door (Scene Round 1 picture 13, remade). The flood water is brown swamp water carrying mud and leaves.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 575:

> - At the end: a red sky all over, and whole alligator bodies on the water (Scene Round 1 picture 14, remade). The sky is deep blue with one red band low behind the trees.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 583:

> - The alligator lunging once so that the walker has to pull back. The kit's answer, and SP6: it is seen and never fought.

`kit/06-ASSETS.md`, Settled differences, line 76:

> - `settled` in the config holds the settled points, SP1 to SP16 and the layout entry. The entry whose id is `layout` is not an SP point: it records the rulings of `world/layout.json` and its sha256. The SP points are where the kit differs on purpose from what a picture shows. There the kit wins; everywhere else the picture wins. Each point says where it comes from. The ones that change what a view looks like: SP1 (a place starts in the state before the walker acts), SP3 (the disc), SP5 (the crossing's depth), SP6 (the alligator's pass), SP7 (the vines), SP8 (the hanging roots over the murals), SP10 (the light inside), SP12 (the last look back), SP14 (what `LOOK` is not a target for), SP15 (the flooded room: a wading ledge on three sides, and the deep pool from there out to the left wall) and SP16 (the escape: the temple goes down and the causeway holds). The full list is in `kit/02-SUBJECT.md`, Settled differences and rejected directions.

`kit/06-ASSETS.md`, Settled differences, line 77:

> - The points are the manager's rulings of Dec 1, 2026, each following Brandon's words or the outline he read. Brandon's word changes any of them. These points rest on keys of the final picture set (`keysPendingWords`): SP3, SP6, SP7, SP8, SP10, SP12 and SP14 (the `from` field of each in the config says so).

`kit/06-ASSETS.md`, Settled differences, line 85:

> - `S13`: not a target for the camera height or for where the round door is. It has the camera of `S07`. The picture shows the round door at the end of the hall; the door is at the gate, behind this camera, and the glare of the closing door is seen from the log run.

`kit/06-ASSETS.md`, Settled differences, line 89:

> - `S14`: not a target for the camera's place or for the causeway. The picture shows no causeway above the water, and the causeway holds (settled point SP16).

`world/layout.json`, `differences`:

> 13 (weak pass): look target only for the camera height and for where the round door is. The solve puts it 0.3 m over the floor with a wide lens; held at eye height it does not pass. Same camera as 07. The picture shows the round door at the end of the hall; the door is at the gate, behind this camera, and the glare of the closing door is seen from the log run.

`world/layout.json`, `differences`:

> 14 (weak pass): look target only for the camera's place and for the causeway. Held near the boat's line; the picture shows no causeway above the water, and the ruling has the causeway hold.

## Its area in `world/layout.json`

Copied from `world/layout.json` by the script so that the sheet can be read; the layout stays the source and wins (`kit/02-SUBJECT.md`, The route, line 47).

The area:

```json
{
  "id": "9",
  "name": "The escape",
  "bounds": {
    "min": [
      -18,
      -2.5,
      -52.2
    ],
    "max": [
      24,
      22,
      72
    ]
  },
  "note": "Runs back the way in. No boxes are copied: see \"changes\" for what is different in each reused area. Own path, own cameras. The escape outside is at dusk (see \"sun\").",
  "boat_from_index": 15,
  "water": {
    "basis": "STATED",
    "inside": "RULED: inside, the water rises room by room as the walker runs. Levels are on the up axis of the temple, when the walker is in that room.",
    "inside_levels": [
      {
        "area": "8",
        "level_y": -1.2,
        "note": "Bursts in and starts to rise."
      },
      {
        "area": "7",
        "level_y": -0.8,
        "note": "Chest-deep."
      },
      {
        "area": "6",
        "level_y": 0.5,
        "note": "Knee-deep and rising."
      },
      {
        "area": "5",
        "level_y": 0.5,
        "note": "Knee-deep."
      }
    ],
    "outside": "RULED: outside, the level of the swamp holds at y -1.2 and the causeway holds. The temple goes down.",
    "temple_goes_down": {
      "areas": [
        "4 (the front and the round door, not the forecourt paving)",
        "5",
        "6",
        "7",
        "7a",
        "8"
      ],
      "in_picture_14_m": 4.2,
      "settled_m": 10.0,
      "basis": "ESTIMATED 4.2 from picture 14 (the third tier just awash); settled 10 is CHOSEN",
      "note": "Settled point, at the last look back: only the crown of the tree is above the water. With 10 m down, the top of the front (y 5.5) is 3.3 m under and the top of the heart trunk (y 22) stands 13 m clear."
    },
    "caught": "RULED (Dec 2): the water gets the walker when it closes over his eyes. In each room it reaches a standing walker's eyes at about twice the time the room takes at this file's speeds (a planning number); the builder sets the rise in each room and logs it. A walker who keeps moving at this file's speeds is never caught. After a set-back the room's water starts again from its level in inside_levels. Outside the round door nothing catches the walker."
  },
  "boat": {
    "basis": "STATED",
    "note": "RULED: the flood lifts the boat off its mooring at the landing and the water running in toward the temple carries it to the foot of the causeway flight, where it waits.",
    "from_p": [
      3.1,
      -1.2,
      67.2
    ],
    "to_p": [
      0,
      -1.2,
      24.4
    ]
  },
  "changes": [
    {
      "area": "8",
      "what": "The tree groans, roots tear at the walls, water bursts in through the wall from every side and starts to rise from y -1.2."
    },
    {
      "area": "7",
      "what": "Water chest-deep (1.4 m over the waist-deep floor, y -0.8) and climbing. The far door stays down. The side passage and the cell are under water. The pool is still kept out of.",
      "water_level_y": -0.8
    },
    {
      "area": "6",
      "water_level_y": 0.5,
      "what": "Water knee-deep (0.5 m, y 0.5) and rising. Blocks fall from the roof; new daylight breaks through it; torrents burst through both side walls 2.5 to 3 m up; hanging roots whip."
    },
    {
      "area": "5",
      "what": "RULED: the logs are not a trap in the escape. Any log still hanging has stopped swinging and hangs dead on the axis; any log the walker cut down lies fallen where it fell. Water knee-deep (0.5 m, y 0.5) and rising.",
      "logs": "dead or fallen",
      "water_level_y": 0.5
    },
    {
      "area": "4",
      "what": "The round door rolls shut from its pocket on the +x side. RULED (Dec 2): it follows the walker, not a clock: it rolls as he comes down the log run, is down to its last gap, about 0.5 m at x -1.5 to -1.0, as he reaches it, and shuts behind him once he is through. It never opens again and never shuts him in; what catches a walker who stops in the log run is the water."
    },
    {
      "area": "3",
      "what": "RULED: the causeway holds and the swamp level holds (y -1.2); the temple goes down behind the walker. The boat waits at the foot of the flight.",
      "water_level_y": -1.2
    },
    {
      "area": "2a",
      "what": "Crossed by boat. The wave, 1 to 1.5 m high, rolls out over it. Two alligators scatter (RULED, Dec 2: the big one and one more; the two pairs of eyes of picture 14). The 3 or 4 dark shapes in the wave are logs and wreckage."
    },
    {
      "area": "2",
      "what": "Not walked. The boat passes to the right of the broken end."
    },
    {
      "area": "1",
      "what": "Not reached. Dusk, stars, fireflies."
    }
  ],
  "light": "RULED (Dec 2): inside, in areas 8 to 5 of the escape, the light is the last daylight through the roof holes, as picture 13 shows it, paler than on the way in. From the round door out it is dusk (see sun, at_escape_outside).",
  "unit": "escape",
  "floor_y": null,
  "floor_note": "runs over the floors of areas 8 to 3",
  "water_level_y": null,
  "water_note": "See field \"water\": levels change as the walker runs."
}
```

`solids` (4):

```json
{"name": "Flat boat, waiting", "kind": "prop", "shape": "box", "centre": [0.0, -1.125, 24.4], "size": [1.2, 0.45, 4.5], "turn_y_deg": 0, "moves": true, "basis": "CHOSEN", "note": "The same boat as at the landing. Rest at the end: bow against the lowest dry step of the causeway flight, on the axis, bow toward the temple. RULED: the flood lifted it off its mooring and carried it here. Travel: backs away along the line in field \"line\", about 34 m, with the bow still toward the temple as in picture 14. Sixth pass: the line is re-laid so that the boat, carried along it without turning, clears every trunk and post.", "line": [[0, -1.2, 24.4], [0.5, -1.2, 31.0], [2.3, -1.2, 38.0], [2.3, -1.2, 41.0], [7.4, -1.2, 53.0], [8.3, -1.2, 56.8]]}
{"name": "Alligators scattering from the wave", "kind": "prop", "shape": "box", "centre": [-4.0, -1.35, 32.4], "size": [0.9, 0.4, 3.8], "turn_y_deg": -40.4, "moves": true, "basis": "ESTIMATED", "note": "Picture 14: two pairs of eyes (near left, middle right) and 3 or 4 dark shapes in the wave. RULED (Dec 2): two alligators scatter, the big one and one more (the two pairs of eyes of picture 14). The 3 or 4 dark shapes in the wave are logs and wreckage. Sixth pass: both lines are re-laid through gaps between the trunks, and both end inside the water of the crossing. Field \"line\" is the second animal, near left (this box, which stands at the start of the line): it makes off to the far left, about 8 m. Field \"line_2\" is the big one, on the right: it starts where the way in left it lying (the end of the line of area 1), turned end for end, and makes off to the far right, about 8.5 m. Rest positions and lines CHOSEN.", "line": [[-4.0, -1.2, 32.4], [-9.2, -1.2, 38.5]], "line_2": [[4.17, -1.2, 32.29], [4.09, -1.2, 33.59], [8.67, -1.2, 39.2]]}
{"name": "The wave", "kind": "water", "shape": "box", "centre": [0.0, -0.575, -0.75], "size": [20, 1.25, 1.5], "turn_y_deg": 0, "moves": true, "basis": "ESTIMATED", "note": "1 to 1.5 m high, across the whole width, about 12 m from the bow in picture 14. Seventh pass: no wave in the scene before the boat leaves the flight; from then its place is centre plus travel times the boat's share of its 33.79 m line. Front starts at z 0.0 (the round door), reaches z 20.5 at boat metre 10.5 (picture 14's moment, 12.0 m off the temple-side end of the boat), meets the boat's temple-side end at metre 22.51 (17.3 s at 1.3 m/s, after the 6 s look back and settle end), leaves its far end at metre 26.86, and reaches z 66.0 at the line's end. Over paving and causeway deck (y 0) it runs as a sheet.", "travel": [0, 0, 66.0]}
{"name": "Falling blocks in the hall", "kind": "rock", "shape": "box", "centre": [-0.3, 3.25, -21.75], "size": [0.6, 0.5, 0.5], "turn_y_deg": 0, "moves": true, "basis": "ESTIMATED", "note": "Three in the air in picture 13, 0.4 to 0.6 m each. Travel: fall up to 6.5 m from the roof.", "travel": [0, -6.5, 0]}
```

`openings` (0):

```json
```

`doors` (1):

```json
{"name": "Runs back through every door of areas 8 to 3", "p": null, "width": null, "height": null, "from_unit": "escape", "to_unit": "escape"}
```

`path` (18):

```json
{"p": [-0.1, -1.0, -45.9], "stop_s": 0, "note": "Idol in hand. The tree groans; water bursts in."}
{"p": [0, -1.0, -41.6], "stop_s": 0, "note": ""}
{"p": [0, -2.2, -39.5], "stop_s": 0, "note": "Down into the water."}
{"p": [0.0, -2.2, -38.2], "stop_s": 0, "note": "Flooded room, chest-deep and climbing."}
{"p": [1.1, -2.2, -37.9], "stop_s": 0, "note": "Along the ledge."}
{"p": [1.25, -2.2, -35.95], "stop_s": 0, "note": ""}
{"p": [1.4, -2.2, -32.6], "stop_s": 0, "note": ""}
{"p": [0, -2.2, -32.2], "stop_s": 0, "note": ""}
{"p": [0, 0, -28.6], "stop_s": 0, "note": "Up the stair. Top of the stair."}
{"p": [0, 0, -13.0], "stop_s": 0, "note": "Hall of roots coming down, knee-deep and rising."}
{"p": [0, 0, -1.0], "stop_s": 0, "note": "Log run, knee-deep. The logs hang dead or lie fallen."}
{"p": [-1.2, 0, 0], "stop_s": 2, "note": "Through the gap of the round door as it rolls shut (2 s)."}
{"p": [0, 0, 4.0], "stop_s": 0, "note": "Forecourt."}
{"p": [0, 0, 20.0], "stop_s": 0, "note": "Causeway, which holds; the temple goes down behind."}
{"p": [0, -1.1, 22.9], "stop_s": 3, "note": "Into the boat (3 s)."}
{"p": [0.5, -1.1, 31.0], "stop_s": 0, "note": "By boat from here: not walked."}
{"p": [2.3, -1.1, 38.0], "stop_s": 6, "note": "Last look back: the crown of the tree above the water, the idol in the hand (6 s)."}
{"p": [8.3, -1.1, 58.0], "stop_s": 0, "note": "The boat carries on away."}
```

`fires` (0):

```json
```

`cameras` (2):

```json
{"picture": "references/drafts/scene-round-3/Swamp Temple Expedition - SR3 14 Escape Outside - 2720x1530.png", "scene": "14 The escape, outside", "picture_size": [2720, 1530], "p": [3.5, 4.9, 34.785], "look_at": [2.939, 4.48, 29.834], "vfov_deg": 23.98, "fit": "MEASURED over 5 points: mean 65 px (2.4 percent of width), worst 106 px (3.9 percent) at temple top left. Passes. RULED: outside, the swamp level holds and the temple goes down while the causeway holds; the picture shows it part-way.", "fit_numbers": {"points": 5, "mean_px": 64.6, "worst_px": 105.6, "mean_pct": 2.38, "worst_pct": 3.88, "passes": true}, "temple_drop_m_in_picture": 4.2, "p_with_the_temple_down": [3.5, 0.7, 34.785], "water_level_y_in_picture": 3.0, "hidden": ["Flat boat, waiting", "Alligators scattering from the wave", "The wave", "Falling blocks in the hall"], "note": "ESTIMATED: the picture has the water at about 3.0 on the temple (the third tier just awash): the temple is 4.2 m down, part-way to the settled point. The camera is stored on the up axis of the temple; in the world, where the swamp holds at y -1.2, it is 4.2 m lower (field \"p_with_the_temple_down\"). The grey view draws this as water 4.2 m up a still temple, which is the same from the boat except for the causeway: ruled to hold, drawn awash, and not seen above the water in the picture. Held near the line of the boat and 0.9 to 1.9 m over that water, because the picture is taken from the boat. The boat, wave and alligators are left out of the grey view."}
{"picture": "references/drafts/scene-round-3/Swamp Temple Expedition - SR3 13 Escape Inside - 2720x1530.png", "scene": "13 The escape, inside", "picture_size": [2720, 1530], "p": [0.075, 0.275, -15.086], "look_at": [-0.107, 1.506, -19.928], "vfov_deg": 58.84, "fit": "Takes the solved camera of picture 07. MEASURED: the right wall of this picture sits 12 px across and 0 px up or down from where 07 has it (match score 0.62). Fit of 07: mean 24 px, worst 47 px (1.74 percent of width). The picture matches the hall as seen walking in; in the escape the walker faces the other way. Per ruling the round door it shows at the end of the hall is at the gate, not here: the picture stands for the look of the collapse. Water does not race over the floor (logged; timing). Passes.", "fit_numbers": {"same_as": "07", "wall_shift_px": [12, 0], "mean_px": 24.2, "worst_px": 47.4, "mean_pct": 0.89, "worst_pct": 1.74, "passes": true}, "hidden": ["Hanging roots, thin, across the hall"], "note": "The thin curtain of roots across the hall is left out of the grey view; the picture sees through it. The solve puts this camera low (about 0.3 m over the floor) with a wide lens. Held at eye height it does not pass (worst 161 px). Only five fixed points."}
```

`obstacles` (4):

```json
{"name": "The rising water in the heart", "start_point": [-0.1, -1.0, -45.9], "start_unit": "heart", "faces": [0, 0, 1], "basis": "CHOSEN", "note": "Set back to the altar, idol in hand. The water starts again from the burst."}
{"name": "The rising water in the flooded room", "start_point": [0, -2.2, -38.95], "start_unit": "flooded", "faces": [0, 0, 1], "basis": "CHOSEN", "note": "Set back to the far door of the flooded room, where the walker came into it. The water is chest-deep again (y -0.8) and climbing."}
{"name": "The rising water in the hall of roots", "start_point": [0, 0, -28.6], "start_unit": "roots", "faces": [0, 0, 1], "basis": "CHOSEN", "note": "Set back to the top of the flooded room stair. The water is knee-deep again (y 0.5) and rising."}
{"name": "The rising water in the log run", "start_point": [0, 0, -13.0], "start_unit": "logrun", "faces": [0, 0, 1], "basis": "CHOSEN", "note": "Set back to the log run's door from the hall. The water is knee-deep again (y 0.5) and rising."}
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

- `AGENTS.md`, What you are making (lines 14, 25, 34).
- `kit/00-README.md`, Vocabulary (lines 71, 76).
- `kit/01-BRIEF.md`, The film (line 76); The nine moments (lines 103, 104, 106).
- `kit/03-METHOD.md`, The parts register and fallback chain (lines 81, 88); The places (line 118); Light and the carried light (line 174); Fog and sun shafts (line 192); The creatures (lines 214, 230, 237); Rooms that break (lines 250, 251, 253, 254, 255, 256, 257, 260); Words in the world (line 307); On the headset later (line 364).
- `kit/04-LOOK.md`, 1. The bar (line 17); 3. The light (lines 46, 52, 54, 56); 4. The lens and camera (line 63).
- `kit/05-ARCHITECTURE.md`, The config (lines 61, 94); The state (lines 118, 121, 122); Tests (lines 284, 290, 294).
- `kit/06-ASSETS.md`, The scene pictures and the thing pictures (lines 42, 43).
- `kit/07-QUALITY-BAR.md`, Machine checks (lines 51, 54); Measures (line 73); Judged views (lines 133, 134, 156); Until the sets exist (line 195); R3 · Surface and detail (line 250); R7 · Compression (line 270); What to do with a critic's issues (line 332).
- `kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units (lines 159, 163, 172, 178).
- `kit/09-QA-GAUNTLET.md`, The product (lines 36, 39); The picture (lines 57, 63, 68).
- `kit/10-KICKOFF.md`, The limits you have (line 133).
- `kit/12-SOUND.md`, 3. The list (line 43); 5. Spending (lines 96, 103); 8. In the world (lines 160, 169, 170, 171, 172, 173, 186, 191, 200).
- `kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json` (lines 39, 42, 44, 49); Part B · What the build found, ruled in words (lines 86, 90); Why it exists (lines 111, 113); How the Builder logs this (line 142).
- `kit/addenda/009-the-layouts-seventh-pass.md`, Addendum 009 · The layout's seventh pass (line 5); Part A · The entries of `world/layout.json` that change (lines 15, 19, 20, 21, 24, 27, 37, 40, 41, 48, 49); Part B · Rules in words (no data changed) (lines 78, 81, 83, 84, 85, 87, 89, 92, 93, 94, 102, 117, 119, 120, 123, 125, 127, 128, 130); Why it exists (line 138); What it changes (lines 153, 155); How the Builder logs this (lines 160, 161, 162).
- `kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules (lines 16, 36, 38, 48, 52, 53, 65, 68, 69, 77, 78, 83, 84); How the Builder logs this (line 98).
- `kit/addenda/014-the-layouts-ninth-pass.md`, Part B · The roots on the hall's walls and floor (line 33).
- `kit/addenda/015-one-skin-the-rig-in-code-no-action-played.md`, Part A · Two lines of the kit that differ (line 34).
- `kit/addenda/019-playable-from-landing-to-escape-quality-last.md`, Part B · The lead's five points (line 19).
- `kit/addenda/021-what-this-project-is-the-flood-at-the-end.md`, Part B · The added words, word for word as the lead's mail of 9:49 AM MT gives them (line 15).
- `kit/addenda/023-a-judged-view-shows-its-scene-not-one-part.md`, Part A · What it rests on (lines 12, 14); Part C · The three rows of the record (line 29); Part D · The kit's two lines and the manager's word (lines 35, 39, 41); Part F · What is open (lines 52, 54).
- `kit/addenda/README.md`, Addenda (lines 25, 26, 30, 35, 38).
