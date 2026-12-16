# The sheet of the unit `logrun`

This sheet gathers what the kit says of this one unit, each line with its file and heading. It adds nothing: where the sheet and a kit file differ, the kit file is the plan (`kit/05-ARCHITECTURE.md`, Folders; `AGENTS.md`, Memory). It is made again after any addendum that names the unit, and read at the start of every task on the unit and after a compaction (`kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units). It is written by a script that copies each line from its file by its number; a quoted line is the kit's own, word for word. A line is copied where it names the unit, the log run, its area (5), its picture `S06`, the logs or their ropes; with them stand the lines that hold for every unit and the lines that lead into a list. Of the settled points it holds those its own rows cite. The lines the unit's owner named are copied too: `kit/02-SUBJECT.md`, line 216 (Materials) and line 254 (How danger works), named in the owner's mail to the deputy of Dec 9, 2026, 2:58 PM MT.

Gathered for the unit's owner. The unit is `scenes_far_builder`'s (`kit/PROGRESS.md`, line 571, the entry of Dec 3, 2026, 2:35 AM MT: log run to escape); `hands_builder` wrote this first sheet for that owner, on the deputy's note n3538, Dec 9, 2026, 2:35 PM MT. It changes no ownership and no folder, and nothing of it is offered before the owner has read it.

## The unit in the config

`config/showcase.json`, `units.logrun` (without `build`, the build's own numbers):

```json
{
  "name": "The log run",
  "area": "5",
  "lookSample": false,
  "what": "the stone corridor where spiked logs swing across on thick ropes, and the ropes that can be cut",
  "keys": [
    "S06"
  ],
  "pending": []
}
```

## The world and subject

`kit/02-SUBJECT.md`, The world and subject, line 15:

> Inside: a corridor where spiked logs swing across on ropes; a long hall hung with roots, with murals behind them and one giant spider in the webs at its far end; a flooded room where stone heads hold rings to pull, one of them under the surface among fish and sunken statues; a small side room with the last explorer's bones and journal; and at the heart a chamber open to the sky, where a giant tree has grown through the altar and holds a jade idol in its roots. Taking the idol floods the temple. The walker runs back out through the same rooms as they fill and fall, gets through the round door as it rolls shut, reaches the boat, and looks back as the temple sinks.

`kit/02-SUBJECT.md`, The world and subject, line 41:

> - Consistency: one place, one evening, one way in and the same way out. A room is the same room on the way out as on the way in, with what the walker did to it still done: cut vines stay cut, a dropped log stays down, the round door stays open until the flood rolls it shut. There is one big alligator on the way in, one giant spider and one idol. The tools are the same things from the first minute to the last, and they look the same in every area. Time only goes forward: last light at the landing, the last sunlight in the heart, dusk and the first stars at the end.

## The route

`kit/02-SUBJECT.md`, The route, line 47:

> Sizes in the tables are the World Inventory's ESTIMATED ones. `world/layout.json` is ruled and final, and it wins over any size in this file (SP4). Where a number is copied from it, the text says "from `world/layout.json`". It is copied so that this file can be read; the layout stays the source.

`kit/02-SUBJECT.md`, The route, line 51:

> - The areas are in the order the walker meets them. The way in is areas 1, 2, 2a, 3, 4, 5, 6, 7 and 8, with 7a as an optional side room off 7. Area 9, the escape, runs back out through the rooms of the way in. Each area is one unit, with the id given in The units, below.

`kit/02-SUBJECT.md`, The route, line 54:

> - A picture shows a place at one moment. Where the walker does something first (cuts, brushes, lights, pries, pulls), the place starts in the state before it, and the picture shows the state after it (SP1).

`kit/02-SUBJECT.md`, The route, line 65:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 5 | The log run | 06 | ESTIMATED 15 m long (range 12 to 20, depends on the lens), 2.5 m wide, 3.2 m high (range 3 to 4). Settled (SP4), from `world/layout.json`: 12 m long, 2.5 m wide, 3.2 m high. | A straight stone corridor with a flat slab roof, a hole in the roof about half way along, and spiked logs hanging across it on ropes (3 logs, 6 ropes visible). Wet dark block walls with piers, ripple-ring reliefs, bracket fungi, puddles, broken wood. | Logs swing across one after another (outline). A cut rope drops its log. A hit flashes the picture and sets the walker back to the start of the log run. Dust hangs in the light shafts. Ruled (the manager's call, Dec 2, 2026): each log swings opposite to the one before it, about 3 s there and back on its 2.2 m ropes. The three logs are passed in one go, along a wall and not on the axis; what counts as passable, and what the builder may tune, is told in How danger works. The start of the log run, for a set-back, is the sill just inside the round door, 1.0 m before the near end of the first log. | Time your walk between them, or cut their ropes with the machete and watch them crash down. |

`kit/02-SUBJECT.md`, The route, line 66:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 6 | The hall of roots | 07, 08, 13 | ESTIMATED 15 m long (12 to 15, camera to the webs, depends on the lens), 5 m wide (4 to 5.5), 6.5 m high to the vault crown (6 to 7). What is behind the webs: not settled. Settled (SP4), from `world/layout.json`: 15 m long, 5 m wide, 6.5 m high. | A long straight hall under a stepped stone vault, two holes in the roof, roots hanging like curtains, webs across the far end. Murals (outline: under moss; inventory: painted reliefs showing between roots, little moss). Square piers, pale mushrooms, wet floor. Settled (SP8): hanging roots, not moss, cover the murals. | Cut roots fall and uncover the murals. Cutting the webs makes the spider drop; it rears, strikes, flinches from lantern light, falls after three or four hits. In the escape blocks fall, water bursts through both side walls, the round door rolls shut. Ruled (the manager's call, Dec 2, 2026): the fight is at the near end of the hall, 9.6 m back from the cut webs, as `S08` has it. The round door is at the gate, not in this hall: the glare of the closing door is seen from the log run. | Cut the hanging roots to uncover the murals. Cut into the webs and the giant spider drops. It rears before each strike: step back, then hit it. Lantern light makes it flinch. Three or four good hits and it falls. |

`kit/02-SUBJECT.md`, The route, line 70:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 9 | The escape | 13, 14 | No sizes of its own: its spaces are those of areas 7, 6, 4 and the causeway. ESTIMATED from scene 14: wave front about 12 m from the bow, 1 to 1.5 m high; temple 20 to 35 m away. Settled (SP4), from `world/layout.json`: the way out on foot is 72.6 m, then 36.2 m by boat. | The rooms of the way in, flooding and breaking up; then open water at dusk seen from the boat. Brown torrents, spray and falling blocks inside; outside the temple front sinking, trunks in silhouette, stars, fireflies, a red band of sunset. | Two torrents burst through the hall walls; 3 blocks fall; round door rolls shut; flooded room climbs; temple sinks (outline: only the tree crown left; inventory: picture shows about half above water); one wave rolls out; alligators scatter. Settled (SP12): the picture shows the flood part-way; the film ends with only the tree crown above water. Settled (SP13): the flood lifts the boat off its mooring and carries it to the causeway, where the walker reaches it. Settled (SP16): in the escape the logs hang dead or lie fallen and are not a trap. Inside the water rises; outside the temple goes down while the causeway holds. Ruled (the manager's call, Dec 2, 2026): each room of the escape is one obstacle. The round door is at the gate; it follows the walker and never shuts him in. Two alligators scatter: the big one and one more. | Run back through the flooded room (chest-deep and climbing) and the hall of roots (coming down). Get through the gap of the round door as it rolls shut. Out on the causeway to the waiting boat. Last look back, idol in hand. |

`kit/02-SUBJECT.md`, The route, line 72:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: area 2, "What moves or changes" (SP6); area 3, "What moves or changes" (SP7); area 4, "What moves or changes" (SP7, SP3); area 6, "What it is and how it looks" (SP8); area 7a, "What it is and how it looks" (SP10); area 9, "What moves or changes" (SP12, SP13, SP16); area 2a, "Space" (SP5, SP4); area 3, "Space" (SP4); area 4, "Space" (SP4); area 5, "Space" (SP4); area 6, "Space" (SP4); area 7, "Space" (SP15, SP4); area 7, "What the walker does" (SP15); area 7a, "Space" (SP4); area 8, "Space" (SP4); area 9, "Space" (SP4); area 1, "Space" (SP4); area 2, "Space" (SP4). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: area 5, "What moves or changes"; area 6, "What moves or changes"; area 9, "What moves or changes"; area 2a, "What moves or changes". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): area 5, "What moves or changes"; area 2a, "What moves or changes". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, The route, line 81:

> - Area 5: the set-back point of the logs is [0, 0, -0.6]: just inside the round door, on the sill, 1.0 m before the near end of the first log (z -1.6). The three logs are passed in one go, along a wall and not on the axis. The path points on the axis mark the way through the corridor and are not a rail. 0.4 m lies between two logs, which is not a place to wait. Each log swings opposite to the one before it, about 3 s there and back on its 2.2 m ropes. A rope may still be cut, and a cut log drops, stays down and is walked round. What counts as passable, and what the builder may tune, is told in How danger works (the manager's call, Dec 2, 2026).

`kit/02-SUBJECT.md`, The route, line 85:

> - Area 9: each room of the escape is one obstacle, with its own set-back point (How danger works). Inside, in areas 8 to 5, the light is the last daylight through the roof holes, as `S13` shows it, paler than on the way in; from the round door out it is dusk. The round door is at the gate and follows the walker, not a clock. Two alligators scatter from the wave: the big one and one more. The logs are not a trap. A log still hanging has stopped swinging and hangs dead, or lies fallen where the walker cut it down. Inside, the water rises room by room as the walker runs: the flooded room chest-deep, the hall of roots knee-deep and rising, the log run knee-deep and rising. Outside, the swamp's level holds and the temple goes down while the causeway holds (SP16). By the last look back only the crown of the tree is above the water (SP12). The water running in toward the temple carries the boat to the foot of the causeway flight, where it waits (SP13).

## Mechanisms

`kit/02-SUBJECT.md`, Mechanisms, line 99:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Spiked logs on ropes | 5 | Always swinging; a machete cut drops a log. A hit flashes the picture and sets the walker back to the start of the log run. Ruled (the manager's call, Dec 2, 2026): the start of the log run, for a set-back, is the sill just inside the round door, 1.0 m before the near end of the first log. | The logs swing across the corridor one after another. A cut rope drops its log to the floor. Settled (SP16): in the escape the logs hang dead or lie fallen and are not a trap. Ruled (the manager's call, Dec 2, 2026): the three logs are passed in one go, along a wall and not on the axis; 0.4 m lies between them, which is not a place to wait. What counts as passable, and what the builder may tune, is told in How danger works. Each log swings opposite to the one before it, about 3 s there and back on its 2.2 m ropes. A cut log drops, stays down and is walked round. | 3 logs with spikes; 6 ropes, 2 a log; rope fixings in the roof (not shown) | 06 |

`kit/02-SUBJECT.md`, Mechanisms, line 106:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Flash and set-back | 5, 6, 9. Settled (SP2): and 2a, for the fall off the broken end. | A log, the spider or the rising water gets the walker. Settled (SP2): a fall counts too. | The picture flashes and the walker is set back to the start of that one obstacle. No health bar and no game over. Ruled (the manager's call, Dec 2, 2026): in the escape each room is one obstacle: the heart, the flooded room, the hall of roots and the log run, each with its point in `world/layout.json`. | The logs; the spider; the rising water | none |

`kit/02-SUBJECT.md`, Mechanisms, line 110:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: row Vines that are cut, "What happens" (SP7); row Stone disc, socket and round door, "Parts" (SP3); row Root curtains over the murals, "What happens" (SP8); row Flash and set-back, "Trigger" (SP2); row Spiked logs on ropes, "What happens" (SP16); row Ring heads and the far door, "What happens" (SP15); row Flash and set-back, "Areas" (SP2). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: row Flash and set-back, "What happens"; row Collapse, sinking and the wave, "What happens"; row Spiked logs on ropes, "Trigger"; row Spiked logs on ropes, "What happens". Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, Mechanisms, line 112:

> The flash and set-back is told in full under How danger works. The numbers of a mechanism (how far a thing turns, how fast a log swings) are not given by any picture. They are starting values the builder sets and logs (`kit/01-BRIEF.md`, What the Builder may tune).

## Creatures

`kit/02-SUBJECT.md`, Creatures, line 124:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Bats | Ruled (the manager's call, Dec 2, 2026): the builder's, logged. | Ruled (the manager's call, Dec 2, 2026): real size. | Ruled (the manager's call, Dec 2, 2026): the vault of the hall of roots (area 6), and one now and then in the log run (area 5). | Ruled (the manager's call, Dec 2, 2026): dark, never lit as a thing of their own. | Bats burst out (small reactions). Ruled (the manager's call, Dec 2, 2026): they burst out once, from over the near end of the hall, at the walker's first cut into the hanging roots there or when he passes z -17.0, whichever comes first, and leave through the roof holes. After that one bat now and then crosses high up. They never touch the walker. |

`kit/02-SUBJECT.md`, Creatures, line 136:

> - The bats live in the vault of the hall of roots. They burst out once, from over the near end of the hall, at the walker's first cut into the hanging roots there (the path stop at z -14.6) or when he passes z -17.0, whichever comes first (cue L11), and leave through the roof holes. After that one bat now and then crosses high up, in the hall of roots or the log run (cue L12). They are real size and dark, are never lit as a thing of their own, and never touch the walker. How many, their paths and the timing are the builder's, logged in `kit/PROGRESS.md` under "Decisions made by the Builder".

## Things the walker holds or picks up

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 144:

| Thing | Where it is found | Picture | What it is for |
|---|---|---|---|
| Machete | Area 1: stuck in the top of the near mooring post, blade down, wooden grip with a cord loop. | Thing A; scene 01 | Main hand. Cuts vines, hanging roots, webs, reeds and the log ropes; the weapon against the spider. Plan Inputs (manager's reading, to be settled): a start message says to pick it up, and the way forward stays shut until it is held. |

## Light by area

`kit/02-SUBJECT.md`, Light by area, line 168:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 5 | Outline: the lantern is the main light inside. Inventory lists first daylight through the hole in the roof: pale gold-white shafts fanning down and to the right across the middle log. Settled (SP10): both. Daylight through the roof as the picture shows it, and the lantern as the walker's own light everywhere else. | Warm orange glow on the near left wall and root, falling off within ESTIMATED 2 m (reads as the walker's lantern, not in frame). Small orange glow low on the left wall ESTIMATED 6 to 8 m in; its source is not shown. Ruled (the manager's call, Dec 2, 2026, 12:27 AM MT): the warm orange on the near left wall and root is the walker's lantern. The small orange glow is not built: no fire stands in the log run. | Left dark: the near roof, the lower right wall, the floor edges. Ruled (the manager's call, Dec 2, 2026, 12:27 AM MT): there is no small glow for the walker to change. |

`kit/02-SUBJECT.md`, Light by area, line 173:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 9 | Inside: daylight through the roof hole, pale gold-white, one shaft thick with spray. Outside: dusk sky, deep blue above, a red and pink band low behind the temple. | Outside: about 25 stars; yellow-green fireflies; 2 pairs of orange alligator eyes; warm orange-pink light on the inside of the boat. Ruled (the manager's call, Dec 2, 2026): the round door is at the gate. The glare at the edge of the closing door is seen from the log run, not in the hall. | Ruled (the manager's call, Dec 2, 2026, 12:27 AM MT): the boat light is the walker's lantern, in the boat with the walker and out of frame. Ruled (the manager's call, Dec 2, 2026): inside, in areas 8 to 5, the light is the last daylight through the roof holes, as `S13` shows it, paler than on the way in; its group is `openings`. From the round door out it is dusk. |

`kit/02-SUBJECT.md`, Light by area, line 175:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: area 5, "Main light" (SP10); area 6, "Main light" (SP10); area 7, "Main light" (SP10); area 7a, "Main light" (SP10). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: area 5, "Other lights"; area 5, "Notes"; area 9, "Notes"; area 9, "Other lights". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): area 5, "Notes"; area 9, "Notes"; area 9, "Other lights". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, Light by area, line 179:

> Two lights the pictures leave out of frame are ruled (the manager's call, Dec 2, 2026, 12:27 AM MT):

`kit/02-SUBJECT.md`, Light by area, line 181:

> - `S06`, the log run: the warm orange on the near left wall and root is the walker's lantern.

`kit/02-SUBJECT.md`, Light by area, line 182:

> - `S06`: not a target for the small orange glow low on the left wall of the log run, 6 to 8 m in. That glow is not built, and no fire stands in the log run.

`kit/02-SUBJECT.md`, Light by area, line 186:

> The light of the escape is ruled (the manager's call, Dec 2, 2026). Inside, in areas 8 to 5, it is the last daylight through the roof holes, as `S13` shows it, paler than on the way in; its group is `openings`. From the round door out it is dusk (`dusk`). The round door is at the gate, so the glare at the edge of the closing door is seen from the log run and not in the hall.

`kit/02-SUBJECT.md`, Light by area, line 188:

> A room is never lit by a light that comes from nothing. Every pool of light in the tables has its thing: the sun, a hole in the roof that lets its light in, or the walker's lantern. No fire stands anywhere in this world but the lantern. How the light is made: `kit/03-METHOD.md`, Light and the carried light. The `light` diagnostic view shows it. In this project the `fires` diagnostic view shows which sun shafts are on: `fires` in `world/layout.json` holds the sun shafts, since no fire stands here (`kit/04-LOOK.md`, 9. Diagnostic views).

## Air and surface effects by area

`kit/02-SUBJECT.md`, Air and surface effects by area, line 199:

| Area id | Effects |
|---|---|
| 5 | Mist and dust in the light shafts, thickest under the roof hole and at the far end; wet floor reflections and puddles; moss and algae on the walls, green on the upper right wall and round the reliefs. |

## Materials

`kit/02-SUBJECT.md`, Materials, line 211:

> - Wood, bark and roots (8): Swamp trunk bark; Dock and boardwalk wood; Boat wood; Spiked log: bark, cut end and spikes; Pale root bark of the temple tree; Hanging root curtain; Bark of the heart tree; Cracked grey root bark

`kit/02-SUBJECT.md`, Materials, line 216:

> - Cloth, rope, leather and paper (4): Hemp rope; Khaki cloth; Sheath leather; Journal paper

`kit/02-SUBJECT.md`, Materials, line 220:

> The picture and the crop that show each material best are in `world/inventory.json`.

## What the walker can do

`kit/02-SUBJECT.md`, What the walker can do, line 229:

| What the walker does | With | What answers |
| --- | --- | --- |
| Cuts vines, hanging roots, webs, reeds and the log ropes | The machete, swung | Cut pieces fall, and float where there is water. A cut rope drops its log |

## How danger works

`kit/02-SUBJECT.md`, How danger works, line 254:

> - Dec 1, 2026, 3:23 PM MT, on danger: "like bone lab has some really awesome stuff for like walking a bridge and having to like dodge like axis swinging from the ceiling and stuff I would definitely want that vibe" (voice-typed; the planner's reading: axes swinging from the ceiling)

`kit/02-SUBJECT.md`, How danger works, line 267:

| Obstacle | What gets the walker | The walker is set back to |
| --- | --- | --- |
| The log run (area 5) | A swinging log | Just inside the round door, on the sill, 1.0 m before the near end of the first log (z -1.6): [0, 0, -0.6] |

`kit/02-SUBJECT.md`, How danger works, line 272:

| Obstacle | What gets the walker | The walker is set back to |
| --- | --- | --- |
| The escape, in the log run (area 9) | The rising water | The log run's door from the hall: [0, 0, -13.0]. The water is knee-deep again and rising |

`kit/02-SUBJECT.md`, How danger works, line 274:

> The seven set-back points are from `world/layout.json`. The point of the hall of roots in the escape, [0, 0, -28.6], is the layout's own, the top of the flooded room stair. It stands in the doorway, 0.6 m before the hall's own box in `world/layout.json` (the hall is z -28.0 to -13.0; the flooded room's door from the hall is at z -28.6), as the logs' point stands on the gate's sill, 0.4 m outside the log run's box. The room a walker is in for the escape is the one the state keeps, the room furthest toward the way out that he has come into, not the one a point happens to lie in (the manager's call, Dec 2, 2026). A room counts as come into when the walker passes its point going out: where a point and a doorway are not on one line, as at the hall of roots, the point rules. The short form of the escape's cause, where one line names it: the rising water in the escape (each room is one obstacle: the heart, the flooded room, the hall of roots and the log run, each with its point in `world/layout.json`).

`kit/02-SUBJECT.md`, How danger works, line 276:

> A log can be dodged or cut down. The three logs are passed in one go, along a wall and not on the axis (the manager's call, Dec 2, 2026):

`kit/02-SUBJECT.md`, How danger works, line 278:

> - 0.4 m lies between two logs, which is not a place to wait. On the axis the body is beside one log or the next all the way.

`kit/02-SUBJECT.md`, How danger works, line 279:

> - The path points of `world/layout.json` on the axis mark the way through the corridor. They are not a rail: the walker and the performer pass the logs along a wall.

`kit/02-SUBJECT.md`, How danger works, line 280:

> - A log touches the walker when the log or one of its spikes meets the walker's shape. The spikes count.

`kit/02-SUBJECT.md`, How danger works, line 281:

> - Seen from above, a log with its spikes is no wider than 0.75 m and no longer than 1.6 m: the spikes that point to the sides reach 0.15 m beyond the log, the short end of what `world/inventory.json` gives ("0.15 to 0.25 long"), and the log's two cut ends carry none, as picture `S06` shows them. Each log lies along the corridor, as `world/layout.json` gives it: the 1.6 m runs along the corridor and the 0.75 m across it. The first log reaches from z -1.6 to z -3.2, the second from z -3.6 to z -5.2 and the third from z -5.6 to z -7.2. This is the manager's starting shape (Dec 2, 2026); the builder may tune it, logged, as long as the logs can still be passed.

`kit/02-SUBJECT.md`, How danger works, line 282:

> - The piers just past the third log (z -7.7 to -7.2) stand 0.15 m proud of each wall. A walker along a wall steps in before he reaches them, while he is still beside the third log: by z -7.0.

`kit/02-SUBJECT.md`, How danger works, line 283:

> - Each log swings opposite to the one before it, about 3 s there and back on its 2.2 m ropes. `world/layout.json` says: "a walker who goes as the first log swings clear meets each next log swinging clear". That sentence is the layout's. It holds for a walker along the side, not for one on the axis.

`kit/02-SUBJECT.md`, How danger works, line 284:

> - CALCULATED by the manager from `world/layout.json`, not run in a build, for a round body `walk.bodyWidthM` across at `walk.walkSpeedMps`, the swing taken as a smooth one. On the axis no start gets through. With bare logs, on a straight line 0.9 m from the axis, which just clears the piers, the starts that get through make a window of about 0.7 s in each 3 s. With spikes that reach 0.15 m to each side the window is about 0.45 s on that line and about 0.55 s along the wall with a step in before the piers; tuning the phases, or bringing the swing in to 0.7 m each side, gives about 0.5 s on that line and about 0.6 s along the wall.

`kit/02-SUBJECT.md`, How danger works, line 285:

> - What counts as passable (`npm run walk`): scripted walkers start from the sill 0.1 s apart through two whole swings, and walk at `walk.walkSpeedMps` without stopping along the builder's logged line. At least five starts in a row reach the far side of the third log untouched. One more walker starts outside that run, is hit, and ends on the sill. Five and 0.1 s are the test's numbers: they stay in words and have no config key.

`kit/02-SUBJECT.md`, How danger works, line 286:

> - The builder tunes the swing's time, phase and width and the walker's line, and logs each. Phase, width and line come first: a swing time far from the 3 s of a 2.2 m rope reads as false. The three logs keep one swing time between them. At full swing a log with its spikes still leaves less than `walk.bodyWidthM` at the wall, so that nobody can stand beside a log and wait.

`kit/02-SUBJECT.md`, How danger works, line 287:

> - What stays: the logs' places, sizes and spacing, the rope length, and `walk.walkSpeedMps`.

`kit/02-SUBJECT.md`, How danger works, line 288:

> - The check is run in Phase 2 on stand-in logs that have the shape of the spiked log seen from above, and again in Phase 4 when the unit `logrun` lands, on the built logs. A change of line, phase, width or time made then is logged like the first.

`kit/02-SUBJECT.md`, How danger works, line 289:

> - A log never waits for the walker. A cut log drops, stays down and is walked round.

`kit/02-SUBJECT.md`, How danger works, line 290:

> - In the escape the logs are not a trap: they hang dead or lie fallen (SP16).

`kit/02-SUBJECT.md`, How danger works, line 298:

> Each set-back has its sound, and so has the return. `danger.causes` names the cue of each cause (`cue`), and `danger.returnCue` names the cue of the return. The cues are in `sound/cues.json` (`kit/12-SOUND.md`, 3. The list). Here: a fall off the broken end, U04; a swinging log, U03; the spider's strike, U03; the rising water in each of the four rooms of the escape, U04; the return, U05.

`kit/02-SUBJECT.md`, How danger works, line 303:

> - In the escape each room is one obstacle, with the point the table gives: the heart, the flooded room, the hall of roots and the log run. After a set-back the room's water starts again from its level (the manager's ruling, Dec 2, 2026; the same rule is in `danger.note`).

`kit/02-SUBJECT.md`, How danger works, line 310:

> - The round door follows the walker, not a clock. It rolls as he comes down the log run, is down to its last gap, about 0.5 m at x -1.5 to -1.0, as he reaches it, and shuts behind him once he is through. It never opens again and never shuts him in. What catches a walker who stops in the log run is the water. The last gap stays at least 0.1 m wider than `walk.bodyWidthM` until he is through. Its middle, x -1.25, lies in line with the corridor's wall: the walker steps to the side in the 0.7 m between the end of the corridor's walls (z -1.0) and the door (z -0.3). A walker who keeps heading for the gap gets through: the jamb and the door's edge may turn him, and neither stops him. The 0.5 m is the layout's figure. If a scripted walker comes to a stop there, the builder holds the door further open for the walker, up to 0.8 m (the door's edge no further than x -0.7), and logs the gap. The door still shuts behind him. The test (`npm run walk`, with the escape's lists): scripted walkers reach the end of the corridor's walls (z -1.0) at places 0.1 m apart across its width and, from there, head for the middle of the gap; every one gets through, and none comes to a stop. Whether a person on a headset gets through at the first try is UNKNOWN until one is used (the Quest stage). The layout's path point there, [-1.2, 0, 0], marks the gap and is not a rail. A builder who widens the body widens the gap with it and logs both (the manager's call, Dec 2, 2026).

`kit/02-SUBJECT.md`, How danger works, line 311:

> - Nothing that falls in the escape lands on the walker: not a block from the roof, not a root, not a log. The builder sets where and when each falls, beside the way and never on it, keeps the way passable, and logs it. A torrent through a wall may hit the walker and push; it does not set him back.

## Moving and hands

`kit/02-SUBJECT.md`, Moving and hands, line 364:

> - The walker's body: an upright shape, round, seen from above, and `walk.bodyWidthM` across, under the walker's head, from the floor to the head. Walls and solid things stop it. It is what a log, a creature's strike or a falling piece touches when a file says a thing touches, hits or lands on the walker. The water goes by the eyes, not by this shape. It stays narrower than every gap the route asks the walker through. It is the manager's starting number (Dec 2, 2026); the builder may tune it, logged.

## The units

`kit/02-SUBJECT.md`, The units, line 391:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `logrun` | The log run | 5 | Phase 4 | The corridor and its spiked logs on ropes, swinging and cut down | `S06` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 402:

> - The fixed stills and the clip of every unit: `kit/07-QUALITY-BAR.md`, Judged views. Every unit has a test view, `<unit>.test` in `views`. The look-sample unit also has `boardwalk.look`, at the camera of `LOOK`, beside `LOOK`. The units `roots`, `spider` and `escape` also have a walker's still each (`roots.walker`, `spider.walker`, `escape.walker`); Framing checks tells why.

## Views no picture shows

`kit/02-SUBJECT.md`, Views no picture shows, line 422:

| Area id | Views missing |
|---|---|
| 4, 5 | 12: the view through the open door into the log run, and the door seen from inside the log run |

`kit/02-SUBJECT.md`, Views no picture shows, line 423:

| Area id | Views missing |
|---|---|
| 5, 6 | 13: the far end of the log run where it meets the hall of roots, and the log run seen walking back |

`kit/02-SUBJECT.md`, Views no picture shows, line 424:

| Area id | Views missing |
|---|---|
| 5 | 14: a cut log lying on the floor, and where the ropes are fixed in the roof |

`kit/02-SUBJECT.md`, Views no picture shows, line 437:

| Area id | Views missing |
|---|---|
| 4, 5, 6, 7, 7a, 8 | 31: the whole temple from above or in plan: how the log run, the hall, the flooded room, the side room and the heart sit behind the temple front |

`kit/02-SUBJECT.md`, Views no picture shows, line 439:

> Before it builds one of these views, the builder makes a working picture for it, in the look of the keys, and logs it (`kit/06-ASSETS.md`, Generated and working pictures). A working picture guides the build. It is never a critic target and never shown to Brandon as approved.

## Points the pictures do not settle

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 447:

> 5. Where the round door sits: the outline order is gate, log run, hall; scene 13 shows the door at the end of the hall of roots.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 448:

> 6. Whether the escape passes through the log run: the outline lists areas 7, 6 and 4.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 458:

> 16. What the spikes on the logs are made of (iron or wood).

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 461:

> 19. The source of the orange light on the near walls in scenes 06, 07 and 11: it reads as the walker's lantern, which is not in frame.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 466:

> Since the World Inventory wrote this list:

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 471:

> - Point 5: the round door is at the gate, and the temple inside is one straight line. Picture `S13` stands for the look of the collapse, not for where the door is (the Final Picture Set's note on picture 13). The picture shows the door at the end of the hall; the door is at the gate, behind that camera, and the glare of the closing door is seen from the log run (`world/layout.json`).

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 472:

> - Point 6: the escape passes through the log run. The logs hang dead or lie fallen and are not a trap (SP16).

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 479:

> - Point 19: the orange light is the walker's lantern (SP10, and the Final Picture Set's note on picture 07). The small orange glow low on the left wall of `S06` and the warm light inside the boat in `S14` are ruled too; both are told under the Light by area table.

## Pieces

`kit/02-SUBJECT.md`, Pieces, line 494:

> Reused: 45 (Giant trunks with buttressed bases, Hanging moss strands, Dock and mooring posts - and old posts in the water, Deck planks, Duckweed patches, Pale roots under the surface, Sunken planks, Thick hanging vines, Leafy vines on the door, Bracket fungi, Pale mushrooms, Carved heads on plinths - root-wrapped type and disc-and-fringe type, Fallen heads, Plinths carved with ripple rings, Kerb stones, Paving slabs, Wall blocks, Wall piers, Ripple-ring reliefs on walls, Top blocks of the temple, Sill slabs under the door, Wall heads in the flooded room, Pull rings, Thin hanging roots, Roots on floors and over stone, Holes that let daylight in, Spiked logs, Log ropes, Cobweb clusters, Ferns, Orchid blooms, Fallen pieces carved with ripple rings, Stepping slabs in front of the altar, Fallen leaves, Broken wood on the floor, Food cans, Gold coins and rings, Water weed tufts, Small fish, Snails, Fireflies, Stars, Alligators, Falling blocks, Torrents through the hall walls)

## Framing checks

`kit/02-SUBJECT.md`, Framing checks, line 502:

> - Every unit's test view (`<unit>.test` in `views`) is the camera of its first scene picture as `world/layout.json` gives it: the same place, direction and field of view. For `escape` that is `S13`; `S14` is judged by its compare still. Two test views are not a picture's camera: `alligator.test` and `hands.test`, both told below. The `world` command fails if a view and the layout disagree.

`kit/02-SUBJECT.md`, Framing checks, line 507:

> - A judged still is made at the size of the picture it sits beside, read from that picture's file. Most are at `formats.sceneStill`; `S06` is 2480x1395. A judged still with no picture beside it is made at `formats.sceneStill`. A judged clip runs `quality.clipSeconds` along the performer's path.

## Its views

`config/showcase.json`, `views`, the views of the unit:

`views["logrun.test"]`:

```json
{
  "unit": "logrun",
  "camera": "world/layout.json, the camera of S06",
  "beside": "S06",
  "state": {
    "preset": "logrun",
    "tick": 135,
    "note": "RULED by addendum 023, rules 4 and 10, in force Dec 15, 2026, 10:37 PM MT: this view stands at the preset `logrun`, tick 135, and is a trial no longer. The world is made anew from the preset with the config's seed and no inputs. The look by day between tick 135 and tick 45 beside S06 is not owed: tick 135 stands, and rule 2 of that addendum is the way if the quality round wants another tick. To be checked beside its picture (S06). Reworded Dec 16, 2026, by the lead's mail TX-43 of 11:17:34 AM MT, the step of F1 of that addendum. HISTORY, kept from the note as it stood; its measures are of Dec 4, 2026 and were not measured again at the reword: at tick 0 the first log hangs on the corridor's axis, 0.45 m before this camera, and is all the view sees. At tick 135 the three logs are at the far ends of their swing: the first, the nearest, 0.8 m to the left, as S06 has it; the second to the right and the third to the left, each opposite to the one before it, where S06 has the second in the middle and the third to the right. The corridor shows between them (MEASURED Dec 4, 2026 by rays from the camera against the stand-ins, and seen in the still of that day). The build's own reading was the unit as the walker first comes to it, the preset `logrun` at tick 0 (the lead's note n2205 of Dec 4, 2026, 1:08 AM MT, points 1 and 2; added Dec 4, 2026, 1:13 AM MT). Tick 135 stood in place of tick 0 as a trial from Dec 4, 2026, 2:35 AM MT (the lead's note n2260 of 2:11 AM MT, point 1) and was kept as the trial had it by the lead's note n2300 of Dec 4, 2026, 2:51 AM MT (A), which left tick 135 or tick 45 to be judged by day beside S06 (written 2:53 AM MT)."
  }
}
```

## Its keys

`config/showcase.json`, `units.logrun.keys`: `S06`. `units.logrun.pending`: []. `keysPending`: {}.

`keys.S06`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - SR1 06 Log Run - 2480x1395.png",
  "now": "references/drafts/scene-round-1/Swamp Temple Expedition - SR1 06 Log Run - 2480x1395.png",
  "sha256": "0c230dbfcc74b6c2ac765c9ad89e35e43a873eea9ee0d696da8a4e5d5fcfaf0b",
  "shows": "The log run: the stone corridor with spiked logs hanging on ropes",
  "units": [
    "logrun"
  ],
  "note": "Smaller than the others (2480x1395). The warm light near the camera on the left is the walker's lantern. The small warm glow low on the left wall, 6 to 8 m in, is not built (the manager's call, Dec 2)."
}
```

`kit/06-ASSETS.md`, The scene pictures and the thing pictures, line 34:

| Id | File | Unit | Shows |
| --- | --- | --- | --- |
| `S06` | `scene-round-1/Swamp Temple Expedition - SR1 06 Log Run - 2480x1395.png` | `logrun` | The log run. 2480x1395 |

`kit/06-ASSETS.md`, The scene pictures and the thing pictures, line 62:

> Sizes, read from the files (MEASURED Dec 1, 2026): `LOOK` and every other key are 2720x1530, except `S06`, which is 2480x1395. A judged still is made at the size of the picture it sits beside (`kit/04-LOOK.md`, 4. The lens and camera).

## Its settled points

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 517:

> Settled differences: SP1 to SP16 and the layout entry, in `settled` in the config, each with where it comes from. The entry whose id is `layout` is not a settled point: it records the layout's rulings and its sha256. On these the kit beats the picture. They are the manager's rulings, each following Brandon's words or the outline, and Brandon's word changes any of them. The points that rest on a picture rest on a key of the final picture set (`keysPendingWords`): SP3, SP6, SP7, SP8, SP10, SP12 and SP14. See `kit/06-ASSETS.md`, Settled differences.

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

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 530:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP10 | Inside light: daylight shafts through the roof holes as the pictures show, and the lantern as the walker's own light everywhere else. | The outline has the lantern as the main light inside; the pictures show daylight shafts. Both are kept. |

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

`config/showcase.json`, `settled`, `SP10`:

```json
{
  "id": "SP10",
  "point": "Inside light: shafts of light through the roof holes as the pictures show, and the lantern as the walker's own light everywhere else.",
  "from": "the manager's ruling (Dec 1, 2026); follows the outline (Look to aim for); rests on the scene pictures, keys of the final picture set (keysPendingWords)"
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

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 538:

> The World Layout is ruled and final. Its rulings are layout calls. None changes the story, a room's purpose or a creature. Beside the settled points, `world/layout.json` carries these, its fifth pass included (the manager's call, Dec 2, 2026):

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 545:

> - The three logs passed in one go, and their set-back point on the sill.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 548:

> Differences the layout leaves against the pictures. On each, the picture is a target for the look and not for the thing named. `world/layout.json` lists all nine under `differences`, and it wins over this list:

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 553:

> - `S13`: the height of the camera, and where the round door is. The picture shows the round door at the end of the hall. The door is at the gate, behind this camera, and the glare of the closing door is seen from the log run.

`kit/06-ASSETS.md`, Settled differences, line 85:

> - `S13`: not a target for the camera height or for where the round door is. It has the camera of `S07`. The picture shows the round door at the end of the hall; the door is at the gate, behind this camera, and the glare of the closing door is seen from the log run.

`kit/06-ASSETS.md`, Settled differences, line 94:

> - `S06`: not a target for the small orange glow low on the left wall of the log run, 6 to 8 m in. That glow is not built, and no fire stands in the log run. The warm orange on the near left wall and root is the walker's lantern, and that is built (`kit/04-LOOK.md`, 3. The light).

## The addenda that name the unit

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 81:

> Rule 11. The round door and the gap. Both stand.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 84:

> - The gap's point, [-1.2, 0, 0], lies on the line of the corridor's left wall. That is ruled already: it marks the gap and is not a rail, and the walker steps to the side between the end of the walls and the door (`kit/02-SUBJECT.md`, line 310).

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 86:

> Rule 12. The dead logs in the escape. They are passed beside, not on the axis: the lane is 0.72 m wide (MEASURED by the build), which is 0.32 m more than the body. The performer and the scripted walkers take the side of the gap (x below 0). The path's leg on the axis from point 9 to point 10 of the escape measures the way and is not where the feet go, as on the way in (`kit/03-METHOD.md`, line 291). No length changes.

`kit/addenda/015-one-skin-the-rig-in-code-no-action-played.md`, Part A · Two lines of the kit that differ, line 31:

> Rule 4. Things that do not bend, things that bend and are no creature, and the small life.

`kit/addenda/015-one-skin-the-rig-in-code-no-action-played.md`, Part A · Two lines of the kit that differ, line 33:

> - A thing that swings, rolls, falls or breaks and does not bend may be stiff pieces, each a node with its origin at its pivot, moved by code from the slot and the tick. The cut vine curtain is built so, and it stands. Line 141's skeleton is not asked of it.

`kit/addenda/015-one-skin-the-rig-in-code-no-action-played.md`, Part A · Two lines of the kit that differ, line 34:

> - The pieces of the escape and the round door (`kit/03-METHOD.md`, lines 247 and 255), the spiked logs and the boat follow the same reading when they are built. Which of them bends is the builder's to say.

`kit/addenda/023-a-judged-view-shows-its-scene-not-one-part.md`, Part C · The three rows of the record, line 27:

> Rule 4. `logrun.test` stands at the preset `logrun`, tick 135. At tick 0 the first log hangs 0.45 m before the layout's camera and fills the frame.

## Its area in `world/layout.json`

Copied from `world/layout.json` by the script so that the sheet can be read; the layout stays the source and wins (`kit/02-SUBJECT.md`, The route, line 47).

The area:

```json
{
  "id": "5",
  "name": "The log run",
  "bounds": {
    "min": [
      -1.85,
      -0.3,
      -13.0
    ],
    "max": [
      1.85,
      3.7,
      -1.0
    ]
  },
  "note": "Straight corridor on the temple axis, 12 long (CHOSEN from 12 to 20), 2.5 wide, 3.2 high (inventory). Floor y 0. Escape: passed through again (ruling). RULED: the logs are not a trap then; a log still hanging hangs dead, a cut one lies fallen. Water knee-deep and rising. RULED (Dec 2): the three logs are passed in one go. 0.4 m lies between them: no place to wait. Each log swings opposite to the one before it, about 3 s a swing on its 2.2 m ropes; 2.0 m at 1.3 m/s is half a swing, so a walker who goes as the first log swings clear meets each next log swinging clear. The builder tunes swing time, phase and width, and logs it. A rope may still be cut and the log crashes down.",
  "unit": "logrun",
  "floor_y": 0,
  "floor_note": "floor slabs",
  "water_level_y": null,
  "water_note": "Dry on the way in."
}
```

`solids` (12):

```json
{"name": "Floor slabs", "kind": "floor", "shape": "box", "centre": [0.0, -0.15, -7.0], "size": [2.5, 0.3, 12.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Left wall", "kind": "wall", "shape": "box", "centre": [-1.55, 1.6, -7.0], "size": [0.6, 3.2, 12.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Right wall", "kind": "wall", "shape": "box", "centre": [1.55, 1.6, -7.0], "size": [0.6, 3.2, 12.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Roof slabs, near", "kind": "ceiling", "shape": "box", "centre": [0.0, 3.45, -4.35], "size": [3.7, 0.5, 6.7], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Roof slabs, far", "kind": "ceiling", "shape": "box", "centre": [0.0, 3.45, -11.35], "size": [3.7, 0.5, 3.3], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Hole in the roof", "kind": "void", "shape": "box", "centre": [0.0, 3.45, -8.7], "size": [2.5, 0.5, 2.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "2 long, full width, about half way (inventory). Just beyond the piers (picture 06)."}
{"name": "Wall pier, left", "kind": "pillar", "shape": "box", "centre": [-1.175, 1.6, -7.45], "size": [0.15, 3.2, 0.5], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "0.5 wide. Proud 0.15 (CHOSEN; the inventory reads 0.4, which would leave 1.7 m clear)."}
{"name": "Wall pier, right", "kind": "pillar", "shape": "box", "centre": [1.175, 1.6, -7.45], "size": [0.15, 3.2, 0.5], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Beam between the piers", "kind": "ceiling", "shape": "box", "centre": [0.0, 3.05, -7.45], "size": [2.5, 0.3, 0.5], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Picture 06."}
{"name": "Spiked log 1", "kind": "prop", "shape": "cylinder", "centre": [0, 1.0, -2.4], "size": [0.45, 0.45, 1.6], "turn_y_deg": 0, "moves": true, "basis": "CHOSEN", "note": "0.45 thick, 1.6 long (CHOSEN from 1.6 to 2.2), lying along the corridor, centre 1.0 above the floor. Rest: hanging on the axis. Travel: swings across the corridor about 0.8 m to each side (CHOSEN; a still cannot show it). Two ropes 0.05 thick, 2.2 long, to the roof. When its ropes are cut it drops 0.78 m to the floor. Logs are 2.0 m apart (CHOSEN); picture 06 has them 1 to 1.5 m apart.", "axis": "z", "length": 1.6, "travel": [0.8, 0, 0]}
{"name": "Spiked log 2", "kind": "prop", "shape": "cylinder", "centre": [0, 0.8, -4.4], "size": [0.45, 0.45, 1.6], "turn_y_deg": 0, "moves": true, "basis": "CHOSEN", "note": "0.45 thick, 1.6 long (CHOSEN from 1.6 to 2.2), lying along the corridor, centre 0.8 above the floor. Rest: hanging on the axis. Travel: swings across the corridor about 0.8 m to each side (CHOSEN; a still cannot show it). Two ropes 0.05 thick, 2.2 long, to the roof. When its ropes are cut it drops 0.58 m to the floor. Logs are 2.0 m apart (CHOSEN); picture 06 has them 1 to 1.5 m apart.", "axis": "z", "length": 1.6, "travel": [0.8, 0, 0]}
{"name": "Spiked log 3", "kind": "prop", "shape": "cylinder", "centre": [0, 1.2, -6.4], "size": [0.45, 0.45, 1.6], "turn_y_deg": 0, "moves": true, "basis": "CHOSEN", "note": "0.45 thick, 1.6 long (CHOSEN from 1.6 to 2.2), lying along the corridor, centre 1.2 above the floor. Rest: hanging on the axis. Travel: swings across the corridor about 0.8 m to each side (CHOSEN; a still cannot show it). Two ropes 0.05 thick, 2.2 long, to the roof. When its ropes are cut it drops 0.97 m to the floor. Logs are 2.0 m apart (CHOSEN); picture 06 has them 1 to 1.5 m apart.", "axis": "z", "length": 1.6, "travel": [0.8, 0, 0]}
```

`openings` (2):

```json
{"name": "From the round door", "centre": [0, 1.5, -1.0], "width": 2.5, "height": 3.0, "leads_to": "4", "basis": "CHOSEN"}
{"name": "To the hall of roots", "centre": [0, 1.6, -13.0], "width": 2.5, "height": 3.2, "leads_to": "6", "basis": "CHOSEN"}
```

`doors` (2):

```json
{"name": "From the round door", "p": [0, 1.5, -1.0], "width": 2.5, "height": 3.0, "from_unit": "logrun", "to_unit": "gate"}
{"name": "To the hall of roots", "p": [0, 1.6, -13.0], "width": 2.5, "height": 3.2, "from_unit": "logrun", "to_unit": "roots"}
```

`path` (5):

```json
{"p": [0, 0, -0.6], "stop_s": 6, "note": "Just inside the round door: watch the logs swing and pick the moment (6 s)."}
{"p": [0, 0, -3.4], "stop_s": 0, "note": "Between the first and second log: 0.4 m, not a place to wait. Or cut a rope and the log crashes down."}
{"p": [0, 0, -5.4], "stop_s": 0, "note": "Between the second and third log: not a place to wait."}
{"p": [0, 0, -7.6], "stop_s": 0, "note": "Past the piers, under the hole in the roof."}
{"p": [0, 0, -13.0], "stop_s": 0, "note": "End of the corridor."}
```

`fires` (1):

```json
{"name": "Hole in the roof of the log run", "p": [0, 3.45, -8.7], "state": "sun shaft", "note": "Shaft fans down and to the right across the logs (picture 06)."}
```

`cameras` (1):

```json
{"picture": "references/drafts/scene-round-1/Swamp Temple Expedition - SR1 06 Log Run - 2480x1395.png", "scene": "06 The log run", "picture_size": [2480, 1395], "p": [-0.076, 0.822, -1.15], "look_at": [0.169, 1.214, -6.129], "vfov_deg": 39.05, "fit": "MEASURED over 8 points: mean 54 px (2.2 percent of width), worst 77 px (3.1 percent) at left pier at the roof. Passes.", "fit_numbers": {"points": 8, "mean_px": 53.8, "worst_px": 76.5, "mean_pct": 2.17, "worst_pct": 3.09, "passes": true}, "moved": ["Round stone door"], "offsets": {"Spiked log 1": [-0.8, 0.2, 0], "Spiked log 3": [0.8, 0.2, 0]}, "note": "ESTIMATED from the picture: the first log is drawn swung to the left wall and the third to the right wall; the second hangs near the middle. Held inside the corridor, just past the round door, which is drawn rolled open for this view. Left free, the solve backs out through the doorway with a longer lens."}
```

`obstacles` (1):

```json
{"name": "The spiked logs", "start_point": [0, 0, -0.6], "start_unit": "logrun", "faces": [0, 0, -1], "basis": "CHOSEN", "note": "A walker hit by a log is set back to just inside the round door, on the sill, 1.0 m before the near end of the first log (z -1.6). The point stands on the gate's sill, 0.4 m outside the log run's box, on purpose."}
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

- `kit/00-README.md`, Vocabulary.
- `kit/01-BRIEF.md`, What it is; The nine moments.
- `kit/03-METHOD.md`, The parts register and fallback chain; Light and the carried light; Fog and sun shafts; The creatures; Rooms that break; The performer; Determinism and simulation caching.
- `kit/04-LOOK.md`, 3. The light; 5. Exposure, tone and colour; 6. Glow.
- `kit/05-ARCHITECTURE.md`, The frame interface; Recording and rendering; Tests.
- `kit/06-ASSETS.md`, The scene pictures and the thing pictures; Settled differences.
- `kit/07-QUALITY-BAR.md`, Machine checks; Judged views; Until the sets exist.
- `kit/08-BUILD-ORDER.md`, Phase 2 · Engine and blockout; Phase 3 · The look sample (quality team); Phase 4 · The remaining units.
- `kit/09-QA-GAUNTLET.md`, The product; The picture.
- `kit/12-SOUND.md`, 3. The list; 5. Spending; 8. In the world.
- `kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words.
- `kit/addenda/015-one-skin-the-rig-in-code-no-action-played.md`, Part A · Two lines of the kit that differ.
- `kit/addenda/023-a-judged-view-shows-its-scene-not-one-part.md`, Part A · What it rests on; Part C · The three rows of the record; Part D · The kit's two lines and the manager's word; Part F · What is open.
- `world/layout.json`, area 9, `obstacles` and `changes`: the log run in the escape.
