# The sheet of the unit `roots`

This sheet gathers what the kit says of this one unit, each line with its file and heading. It adds nothing: where the sheet and a kit file differ, the kit file is the plan (`kit/05-ARCHITECTURE.md`, Folders; `AGENTS.md`, Memory). It is made again after any addendum that names the unit, and read at the start of every task on the unit and after a compaction (`kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units). It is written by a script that copies each line from its file by its number; a quoted line is the kit's own, word for word. A line is copied where it names the unit, the hall of roots, its area (6), its pictures `S07` and `S08`, the hanging roots, the murals, the webs or the bats; with them stand the lines that hold for every unit and the lines that lead into a list. Of the settled points it holds those its own rows cite. Of the addenda it holds, each whole, the rules laid on the hall: addendum 008, rule 10; addendum 009, rules 4 and 10; addendum 012, rule 7; addendum 014, rules 1 to 3 and 5; and the two lines under What it changes that say how a copied line is read (addendum 008, line 133; addendum 014, line 79).

Gathered for the unit's owner. The unit is `scenes_far_builder`'s (`kit/PROGRESS.md`, line 571, the entry of Dec 3, 2026, 2:35 AM MT: log run to escape); `hands_builder` wrote this first sheet for that owner, on the deputy's note n3538, Dec 9, 2026, 2:39 PM MT. It changes no ownership and no folder, and nothing of it is offered before the owner has read it.

## The unit in the config

`config/showcase.json`, `units.roots` (without `build`, the build's own numbers):

```json
{
  "name": "The hall of roots",
  "area": "6",
  "lookSample": false,
  "what": "the long hall under a stone vault: hanging roots over the murals, daylight shafts through the roof holes, the webs across the far end",
  "keys": [
    "S07",
    "S08"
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

`kit/02-SUBJECT.md`, The route, line 80:

> - Areas 4 to 8: the temple inside is one straight line. The tree on the temple roof and the tree of the heart are one tree, with two trunks.

`kit/02-SUBJECT.md`, The route, line 82:

> - Area 6: the cut webs, [0, 0, -25.6], are the set-back point of the spider. The fight itself is 9.6 m back up the hall, at its near end: the walker at z -16.0 and the spider at z -18.5, 2.5 m off, as `S08` has it.

`kit/02-SUBJECT.md`, The route, line 85:

> - Area 9: each room of the escape is one obstacle, with its own set-back point (How danger works). Inside, in areas 8 to 5, the light is the last daylight through the roof holes, as `S13` shows it, paler than on the way in; from the round door out it is dusk. The round door is at the gate and follows the walker, not a clock. Two alligators scatter from the wave: the big one and one more. The logs are not a trap. A log still hanging has stopped swinging and hangs dead, or lies fallen where the walker cut it down. Inside, the water rises room by room as the walker runs: the flooded room chest-deep, the hall of roots knee-deep and rising, the log run knee-deep and rising. Outside, the swamp's level holds and the temple goes down while the causeway holds (SP16). By the last look back only the crown of the tree is above the water (SP12). The water running in toward the temple carries the boat to the foot of the causeway flight, where it waits (SP13).

## Mechanisms

`kit/02-SUBJECT.md`, Mechanisms, line 100:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Root curtains over the murals | 6 | Machete swings. | Roots are cut and fall; the murals show the order for the rings in area 7. The pictures show paint traces and no readable order: not settled. Settled (SP8): hanging roots, not moss, cover the murals. Once the roots are cut, the murals show the order of the rings clearly enough to read. | Hanging roots; painted murals behind them | 07 |

`kit/02-SUBJECT.md`, Mechanisms, line 101:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Webs and the spider's drop | 6 | A machete cut into the webs. | The webs are cut into and the spider drops out of them. | Web mass across the far end; giant spider | 07, 08 |

`kit/02-SUBJECT.md`, Mechanisms, line 102:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Ring heads and the far door | 7 | All rings pulled in the right order. | Rings are pulled by hand in the order the murals showed; one is found by putting the head under the water; the far door opens. How many rings and their order: not settled. Settled (SP15): four rings: back wall left, back wall right, the far half of the right wall (half in the water), and one under the surface at the edge of the landing. The middle head, which has no ring, rides on the far door. | 5 wall heads in scene 09; 3 rings above or at the surface and 1 under it (outline: the stone heads' rings; inventory: the Scene Round 1 Brief says a bronze ring); far door (not pictured) | 09, 10 |

`kit/02-SUBJECT.md`, Mechanisms, line 105:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Collapse, sinking and the wave | 9 | Taking the idol. | The flooded room climbs to chest-deep; the hall comes down; the door closes to a gap; outside the temple sinks until only the crown of the tree shows; a wave rolls out and the alligators scatter from it. Ruled (the manager's call, Dec 2, 2026): each room of the escape is one obstacle. The round door follows the walker and never shuts him in. Two alligators scatter from the wave: the big one and one more. | Falling blocks; torrents through the hall walls; daylight breaking through the roof; round door rolling shut; temple sinking; one wave; alligators | 13, 14 |

`kit/02-SUBJECT.md`, Mechanisms, line 106:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Flash and set-back | 5, 6, 9. Settled (SP2): and 2a, for the fall off the broken end. | A log, the spider or the rising water gets the walker. Settled (SP2): a fall counts too. | The picture flashes and the walker is set back to the start of that one obstacle. No health bar and no game over. Ruled (the manager's call, Dec 2, 2026): in the escape each room is one obstacle: the heart, the flooded room, the hall of roots and the log run, each with its point in `world/layout.json`. | The logs; the spider; the rising water | none |

`kit/02-SUBJECT.md`, Mechanisms, line 108:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Small reactions | all | The walker coming near. | Frogs jump, bats burst out, the snake moves off, fish scatter from the hand. | Frogs; bats; snake; fish | 10 |

`kit/02-SUBJECT.md`, Mechanisms, line 110:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: row Vines that are cut, "What happens" (SP7); row Stone disc, socket and round door, "Parts" (SP3); row Root curtains over the murals, "What happens" (SP8); row Flash and set-back, "Trigger" (SP2); row Spiked logs on ropes, "What happens" (SP16); row Ring heads and the far door, "What happens" (SP15); row Flash and set-back, "Areas" (SP2). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: row Flash and set-back, "What happens"; row Collapse, sinking and the wave, "What happens"; row Spiked logs on ropes, "Trigger"; row Spiked logs on ropes, "What happens". Every other cell is the World Inventory's.

## Creatures

`kit/02-SUBJECT.md`, Creatures, line 119:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Giant spider | 1 | ESTIMATED 3 to 4 m across the legs as it stands reared, 3 to 4 m from the floor to the raised leg tips, body about 1 m across (hall taken as 5 m wide). Settled (SP4), from `world/layout.json`: body 1.2 m across, leg span about 2.6 m. | Area 6, in the webs at the far end of the hall (scene 08; thing E) | Dense brown hair, lit gold at the edges; dark curved fangs; the tarantula type (thing E, the manager's pick). | Drops out of the webs when they are cut. Rears before each strike. Strikes. Flinches from lantern light. Takes three or four good hits, then falls. If it gets the walker: flash and set back to the start of the fight. Ruled (the manager's call, Dec 2, 2026): the walker is set back to the cut webs. The spider is whole again, back up in the webs, and drops again a beat after the walker's return: not under 1 s, set and logged by the builder. Hits landed before do not count. What was cut stays cut. The fight itself is 9.6 m back up the hall, at its near end, the walker 2.5 m from the spider, as `S08` has it. |

`kit/02-SUBJECT.md`, Creatures, line 124:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Bats | Ruled (the manager's call, Dec 2, 2026): the builder's, logged. | Ruled (the manager's call, Dec 2, 2026): real size. | Ruled (the manager's call, Dec 2, 2026): the vault of the hall of roots (area 6), and one now and then in the log run (area 5). | Ruled (the manager's call, Dec 2, 2026): dark, never lit as a thing of their own. | Bats burst out (small reactions). Ruled (the manager's call, Dec 2, 2026): they burst out once, from over the near end of the hall, at the walker's first cut into the hanging roots there or when he passes z -17.0, whichever comes first, and leave through the roof holes. After that one bat now and then crosses high up. They never touch the walker. |

`kit/02-SUBJECT.md`, Creatures, line 125:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Insects | not settled (not given) | Specks. | Areas 6 and 8, in the light shafts (scenes 07, 12); round the lantern (outline) | Dark specks in the light shafts in the pictures. | Drawn to the lantern when it is held up (outline). Drift in the light shafts. |

`kit/02-SUBJECT.md`, Creatures, line 130:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: row Big alligator, "How it moves" (SP6); row Giant spider, "Size" (SP4). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: row Giant spider, "How it moves"; row Big alligator, "How many"; row Fireflies, "How it looks"; row Bats, "How it moves"; row Things that brush past under the water, "How it moves". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): row Bats, "How many"; row Bats, "Size"; row Bats, "Where"; row Bats, "How it looks"; row Things that brush past under the water, "How many"; row Things that brush past under the water, "Size"; row Things that brush past under the water, "How it looks". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, Creatures, line 132:

> Two creatures are units of their own, the big alligator (`alligator`) and the giant spider (`spider`). What each does, the hits it takes to fall and what it never does are in `creatures`. The alligator is a presence: it is seen, and it never touches the walker. There is one on the way in, the big one. In the escape there are two, the big one and one more, the two pairs of eyes of `S14`: they scatter from the wave in the water of the crossing as the boat passes (cue C05). The 3 or 4 dark shapes in the wave are logs and wreckage, not animals. The small life (the snake, the fish, frogs, fireflies, bats, insects, snails, the wading bird) belongs to the unit of the area it lives in. How a creature is made to move like an animal: `kit/03-METHOD.md`, The creatures.

`kit/02-SUBJECT.md`, Creatures, line 136:

> - The bats live in the vault of the hall of roots. They burst out once, from over the near end of the hall, at the walker's first cut into the hanging roots there (the path stop at z -14.6) or when he passes z -17.0, whichever comes first (cue L11), and leave through the roof holes. After that one bat now and then crosses high up, in the hall of roots or the log run (cue L12). They are real size and dark, are never lit as a thing of their own, and never touch the walker. How many, their paths and the timing are the builder's, logged in `kit/PROGRESS.md` under "Decisions made by the Builder".

## Things the walker holds or picks up

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 144:

| Thing | Where it is found | Picture | What it is for |
|---|---|---|---|
| Machete | Area 1: stuck in the top of the near mooring post, blade down, wooden grip with a cord loop. | Thing A; scene 01 | Main hand. Cuts vines, hanging roots, webs, reeds and the log ropes; the weapon against the spider. Plan Inputs (manager's reading, to be settled): a start message says to pick it up, and the way forward stays shut until it is held. |

## Light by area

`kit/02-SUBJECT.md`, Light by area, line 169:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 6 | Outline: the lantern is the main light inside. Inventory lists first daylight through the near roof hole: pale gold-white, one shaft straight down the middle of the hall. Settled (SP10): both. Daylight through the roof as the picture shows it, and the lantern as the walker's own light everywhere else. | Gold-white shaft through the gap high on the right, bright floor patch ESTIMATED 2 m long. Cool white glow through the webs at the far end. Warm orange on the near left roots and wall (reads as the walker's lantern, not in frame). | Lantern light makes the spider flinch. Left dark: the vault either side of the hole, the right wall below the gap, the far end behind the webs. |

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

`kit/02-SUBJECT.md`, Air and surface effects by area, line 200:

| Area id | Effects |
|---|---|
| 6 | Mist and dust in both shafts and low at the far end; floating specks and one flying insect; webs with caught leaves; wet floor, puddles and scattered leaves; in the escape spray, dust and falling grit fill the hall. |

## Materials

`kit/02-SUBJECT.md`, Materials, line 211:

> - Wood, bark and roots (8): Swamp trunk bark; Dock and boardwalk wood; Boat wood; Spiked log: bark, cut end and spikes; Pale root bark of the temple tree; Hanging root curtain; Bark of the heart tree; Cracked grey root bark

`kit/02-SUBJECT.md`, Materials, line 217:

> - Paint (1): Mural paint, red and white on stone

`kit/02-SUBJECT.md`, Materials, line 218:

> - Creature and body (4): Spider web; Spider hair and fangs; Bone; Alligator hide

`kit/02-SUBJECT.md`, Materials, line 220:

> The picture and the crop that show each material best are in `world/inventory.json`.

## What the walker can do

`kit/02-SUBJECT.md`, What the walker can do, line 229:

| What the walker does | With | What answers |
| --- | --- | --- |
| Cuts vines, hanging roots, webs, reeds and the log ropes | The machete, swung | Cut pieces fall, and float where there is water. A cut rope drops its log |

`kit/02-SUBJECT.md`, What the walker can do, line 235:

| What the walker does | With | What answers |
| --- | --- | --- |
| Pulls the stone heads' rings | A hand | Pulled in the order the murals showed, they open the far door |

`kit/02-SUBJECT.md`, What the walker can do, line 240:

| What the walker does | With | What answers |
| --- | --- | --- |
| Comes near small life | Nothing | Frogs jump, bats burst out, the snake moves off, fish scatter from the hand |

## How danger works

`kit/02-SUBJECT.md`, How danger works, line 268:

| Obstacle | What gets the walker | The walker is set back to |
| --- | --- | --- |
| The spider (area 6) | A strike | The cut webs, where the fight starts: [0, 0, -25.6] |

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

`kit/02-SUBJECT.md`, How danger works, line 292:

> The spider shows each strike before it comes: it rears first. After a set-back the spider is whole again, back up in the webs, and drops again a beat after the walker's return: not under 1 s, set and logged by the builder. Hits landed before do not count. What was cut stays cut. The fight itself is 9.6 m back up the hall from the cut webs, the walker at z -16.0 and the spider at z -18.5.

`kit/02-SUBJECT.md`, How danger works, line 303:

> - In the escape each room is one obstacle, with the point the table gives: the heart, the flooded room, the hall of roots and the log run. After a set-back the room's water starts again from its level (the manager's ruling, Dec 2, 2026; the same rule is in `danger.note`).

## The units

`kit/02-SUBJECT.md`, The units, line 392:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `roots` | The hall of roots | 6 | Phase 4 | The hall, the root curtains, the murals behind them, the webs at the far end | `S07`, `S08` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 398:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `spider` | The spider | 6 | Phase 4 | The spider in the webs, dropping, rearing, striking, flinching from the lantern, fallen | `S08`, `T-E` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 402:

> - The fixed stills and the clip of every unit: `kit/07-QUALITY-BAR.md`, Judged views. Every unit has a test view, `<unit>.test` in `views`. The look-sample unit also has `boardwalk.look`, at the camera of `LOOK`, beside `LOOK`. The units `roots`, `spider` and `escape` also have a walker's still each (`roots.walker`, `spider.walker`, `escape.walker`); Framing checks tells why.

## Views no picture shows

`kit/02-SUBJECT.md`, Views no picture shows, line 423:

| Area id | Views missing |
|---|---|
| 5, 6 | 13: the far end of the log run where it meets the hall of roots, and the log run seen walking back |

`kit/02-SUBJECT.md`, Views no picture shows, line 425:

| Area id | Views missing |
|---|---|
| 6 | 15: the murals uncovered and readable, showing the ring order; 16: the spider in the webs before it drops, and the spider fallen |

`kit/02-SUBJECT.md`, Views no picture shows, line 426:

| Area id | Views missing |
|---|---|
| 6, 7 | 17: the entry end of the hall of roots, and what is behind the webs |

`kit/02-SUBJECT.md`, Views no picture shows, line 435:

| Area id | Views missing |
|---|---|
| all | 29: small life: frogs, bats, the snake, insects round the lantern, fish scattering from a hand |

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

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 461:

> 19. The source of the orange light on the near walls in scenes 06, 07 and 11: it reads as the walker's lantern, which is not in frame.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 466:

> Since the World Inventory wrote this list:

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 469:

> - Point 3: four rings (SP15). Their order is read off the murals (SP8).

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 471:

> - Point 5: the round door is at the gate, and the temple inside is one straight line. Picture `S13` stands for the look of the collapse, not for where the door is (the Final Picture Set's note on picture 13). The picture shows the door at the end of the hall; the door is at the gate, behind that camera, and the glare of the closing door is seen from the log run (`world/layout.json`).

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 479:

> - Point 19: the orange light is the walker's lantern (SP10, and the Final Picture Set's note on picture 07). The small orange glow low on the left wall of `S06` and the warm light inside the boat in `S14` are ruled too; both are told under the Light by area table.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 483:

> - Point 23, added (the manager's call, Dec 2, 2026): the bats. How many, their paths and the timing are the builder's, logged. What is ruled is told under the Creatures table.

## Pieces

`kit/02-SUBJECT.md`, Pieces, line 492:

> Used once: 39 (Flat boat, Coiled mooring rope in the boat, Landing platform of the dock, Iron hook on the mooring post, Boardwalk - one run broken off at its end, Vine curtain across the boardwalk, Fallen branch across the boardwalk, Loose plank standing on end at the break, Flight of steps rising out of the water, Stone disc, Stepped temple front, Door frame: two jambs and a lintel, Round stone door with its socket, Giant tree on the temple roof, Web mass across the far end of the hall, Painted murals, Giant spider, Doorway with a carved frame in the flooded room, Carved band on the back wall of the flooded room, Far door of the flooded room, Sunken step in the flooded room, Ring head under the surface - with ring eyes, Skeleton in khaki, Bush hat, Bedroll, Rusted hurricane lantern, Journal, Tin mug, Candle stub, Giant tree of the heart, Altar, Idol, Root that grips the idol, Fluted pier, Root-wrapped pier at the near right of the heart, Puddle in front of the altar, Machete, Machete sheath, Lantern)

`kit/02-SUBJECT.md`, Pieces, line 494:

> Reused: 45 (Giant trunks with buttressed bases, Hanging moss strands, Dock and mooring posts - and old posts in the water, Deck planks, Duckweed patches, Pale roots under the surface, Sunken planks, Thick hanging vines, Leafy vines on the door, Bracket fungi, Pale mushrooms, Carved heads on plinths - root-wrapped type and disc-and-fringe type, Fallen heads, Plinths carved with ripple rings, Kerb stones, Paving slabs, Wall blocks, Wall piers, Ripple-ring reliefs on walls, Top blocks of the temple, Sill slabs under the door, Wall heads in the flooded room, Pull rings, Thin hanging roots, Roots on floors and over stone, Holes that let daylight in, Spiked logs, Log ropes, Cobweb clusters, Ferns, Orchid blooms, Fallen pieces carved with ripple rings, Stepping slabs in front of the altar, Fallen leaves, Broken wood on the floor, Food cans, Gold coins and rings, Water weed tufts, Small fish, Snails, Fireflies, Stars, Alligators, Falling blocks, Torrents through the hall walls)

## Framing checks

`kit/02-SUBJECT.md`, Framing checks, line 502:

> - Every unit's test view (`<unit>.test` in `views`) is the camera of its first scene picture as `world/layout.json` gives it: the same place, direction and field of view. For `escape` that is `S13`; `S14` is judged by its compare still. Two test views are not a picture's camera: `alligator.test` and `hands.test`, both told below. The `world` command fails if a view and the layout disagree.

`kit/02-SUBJECT.md`, Framing checks, line 507:

> - A judged still is made at the size of the picture it sits beside, read from that picture's file. Most are at `formats.sceneStill`; `S06` is 2480x1395. A judged still with no picture beside it is made at `formats.sceneStill`. A judged clip runs `quality.clipSeconds` along the performer's path.

`kit/02-SUBJECT.md`, Framing checks, line 509:

> - The walker's eyes are at `walk.eyeHeightM` above the floor the walker stands on, in every mode. A test view's camera is the layout's camera, wherever it stands. How far each stands above or below the walker's eye is MEASURED from `world/layout.json`. A low view is a test view whose camera stands more than 1 m below the walker's eye. There are three: `roots.test`, `spider.test` and `escape.test`. They share one camera, which stands 0.28 m over the floor (from `world/layout.json`), because that is where the picture's camera sits. A low view's test still is judged by R1 only (`kit/07-QUALITY-BAR.md`, The critics). Each of the three units also has a walker's still, `<unit>.walker` in `views` (`roots.walker`, `spider.walker`, `escape.walker`): the same place in plan, the same heading, the same state and the same tick as `<unit>.test`, raised to `walk.eyeHeightM` over the floor, level, `formats.captureFovDegrees` wide, at the film tier, at `formats.sceneStill`, with no picture beside it (`beside` is "none"). Each has look targets (`lookTargets`), its unit's pictures, the first of them the picture the unit's test view sits beside: `roots.walker`: `S07`, `S08`; `spider.walker`: `S08`, `T-E`; `escape.walker`: `S13`, `S14`. The critics read them for the look of the place and of the thing in it, not for the camera (the manager's call, Dec 2, 2026). Every critic but R1 judges the walker's still, and R3's crops and the texels measure read it in place of the test still. The walker's stills are for the critics and are not added to a review stop. Every other test view is judged by every critic, as any test view is, the raised ones included (`crossing.test` and `causeway.test`). At a review stop every unit is shown as its test still beside its picture; a unit with no picture at its camera is shown with its look targets beside it. No unit is passed on a still alone (the manager's call, Dec 2, 2026).

## Its views

`config/showcase.json`, `views`, the views of the unit:

`views["roots.test"]`:

```json
{
  "unit": "roots",
  "camera": "world/layout.json, the camera of S07",
  "beside": "S07",
  "state": {
    "preset": "roots",
    "tick": 0,
    "note": "The build's own reading (the lead's note n2100 of Dec 3, 2026, 9:48 PM MT, point 2, and note n2150 of 11:53 PM MT, point 1): the hall as the walk's table has it at the preset roots and its first tick, before any act of the hall: every curtain of roots uncut and the webs across the far end whole, as picture 07 has them. The camera is the view's own, the camera of S07, and not the walker's eye. Added Dec 4, 2026, 12:17 AM MT, with the hand-in that makes the page draw the hall's made files."
  },
  "note": "A low view: the camera stands 0.28 m over the floor, more than 1 m below walk.eyeHeightM. Its still is judged by R1 only; roots.walker is judged by every other critic."
}
```

`views["roots.walker"]`:

```json
{
  "unit": "roots",
  "camera": "the place in plan, the heading, the state and the tick of roots.test, raised to walk.eyeHeightM over the floor, level",
  "fovDegrees": "formats.captureFovDegrees",
  "tier": "film",
  "format": "formats.sceneStill",
  "beside": "none",
  "state": {
    "preset": "roots",
    "tick": 0,
    "note": "The world made anew from the preset, with the config's seed and no inputs, at this tick. The preset `roots` puts the walker at the mouth of the root hall (world/layout.json, the first path point of its area): the webs hang whole and the spider sits in them at the far end, so the hall shows as the walker first sees it. In the performer's whole take the walker enters the root hall at tick 16035 (MEASURED from out/work/walk/whole.inputs.take.json, the take of his newer list with batch 20 on main, Dec 4, 2026, 3:32 AM MT; 16732 in the take before it; the lead's note n2300, D). roots.test names no state of its own. Proposed by engine_builder on the lead's note n2160, point 1b (Dec 4, 2026, 12:30 AM MT): it stands unless the lead's next note overrules it."
  },
  "place": {
    "ofView": "roots.test",
    "note": "The place in plan and the heading of the camera of roots.test, read by code from world/layout.json (src/build/view-cameras.ts): a walker stands there, at walk.eyeHeightM over the floor, and looks straight ahead. Proposed by engine_builder on the lead's note n2160, point 1b (Dec 4, 2026, 12:30 AM MT): it stands unless the lead's next note overrules it."
  },
  "lookTargets": [
    "S07",
    "S08"
  ],
  "note": "The walker's still of a low view. It stands at no picture's camera: lookTargets names the unit's pictures, the first of them the picture the unit's test view sits beside, read for the look of the place and of the thing in it, not for the camera. Every critic but R1 judges it; R3's crops and the texels measure read it in place of the test still. It is for the critics and is not added to a review stop."
}
```

`views["roots.murals"]`:

```json
{
  "unit": "roots",
  "camera": "at walk.eyeHeightM over the floor, where the walk first turns the walker to a mural (world/layout.json: the path point [0.8, 0, -16], the stop \"Hold the lantern up to the murals\" of area 6), looking at the middle of the solid \"Murals on the right wall\"",
  "fovDegrees": "formats.captureFovDegrees",
  "tier": "film",
  "format": "formats.sceneStill",
  "beside": "none",
  "state": {
    "preset": "setback.roots.cutWebs",
    "tick": 0,
    "note": "The world made anew from the preset, with the config's seed and no inputs, at this tick. The walk's own tick at this place is tick 18650 of the performer's whole take, where the walker stands at the stop and his head first rests on the middle of the murals (MEASURED by scenes_far_builder, Dec 4, 2026, 10:31 AM MT, by playing the whole take written on agent/scenes-far 9aeaa6a5 through the walk with no drawing; he comes to the stop at tick 18620 and leaves it after tick 18960). A view's state is a preset with no inputs, so that tick cannot stand here. The preset taken is the one of the hall in which the table has the right curtain cut and the murals uncovered, as they are at the walk's tick: the set-back point after the webs are cut, at its first tick, with the machete and the lantern in the hands. What differs from the walk's tick: the thin roots and the webs are cut too, and the spider still sits at the far end, behind the walker's back. Added on the lead's note n2440 of Dec 4, 2026, 10:24 AM MT, point 3."
  },
  "place": {
    "p": [
      0.8,
      -16
    ],
    "lookAt": [
      2.475,
      1.7,
      -16.1
    ],
    "note": "`p` is x and z of the stop \"Hold the lantern up to the murals (5 s).\" of the path of area 6 in world/layout.json; `lookAt` is the centre of the solid \"Murals on the right wall\" there. The wall's face is 1.65 m from the place."
  },
  "lookTargets": [
    "S07"
  ],
  "note": "A test view, not a judged one (the lead's note n2440 of Dec 4, 2026, 10:24 AM MT, point 3): the camera is at the walker's eyes where the walk first turns him to a mural, in the state named above, so that the murals' paint and the order of the rings can be seen in a still; roots.test does not see them. It stands at no picture's camera; lookTargets names the unit's picture, read for the look of the painted wall, not for the camera. It is added to no review stop and no critic judges it."
}
```

## Its keys

`config/showcase.json`, `units.roots.keys`: `S07`, `S08`. `units.roots.pending`: []. `keysPending`: {}.

`keys.S07`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - SR1 07 Hall of Roots - 2720x1530.png",
  "now": "references/drafts/scene-round-1/Swamp Temple Expedition - SR1 07 Hall of Roots - 2720x1530.png",
  "sha256": "7e7be7d136de1e3cd07de4f7d626fda4401e0c18d7bda82d08c0b74c512e62f1",
  "shows": "The hall of roots: the long vaulted hall with hanging roots, murals, light shafts and the webs across the far end",
  "units": [
    "roots"
  ],
  "note": "The orange light on the near wall is the walker's lantern."
}
```

`keys.S08`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - SR1 08 Spider - 2720x1530.png",
  "now": "references/drafts/scene-round-1/Swamp Temple Expedition - SR1 08 Spider - 2720x1530.png",
  "sha256": "65ee7607eb553d8bb083bd4af77d684b15dcd846491e1261e30f66db17d9872a",
  "shows": "The spider: the giant spider reared in the webs at the far end of the hall of roots",
  "units": [
    "roots",
    "spider"
  ]
}
```

`kit/06-ASSETS.md`, The scene pictures and the thing pictures, line 35:

| Id | File | Unit | Shows |
| --- | --- | --- | --- |
| `S07` | `scene-round-1/Swamp Temple Expedition - SR1 07 Hall of Roots - 2720x1530.png` | `roots` | The hall of roots. The orange light on the near wall is the walker's lantern |

`kit/06-ASSETS.md`, The scene pictures and the thing pictures, line 36:

| Id | File | Unit | Shows |
| --- | --- | --- | --- |
| `S08` | `scene-round-1/Swamp Temple Expedition - SR1 08 Spider - 2720x1530.png` | `roots`, `spider` | The spider |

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

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 528:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP8 | Hanging roots, not moss, cover the murals in the hall of roots. Cutting them uncovers the murals, and the murals show the order of the rings clearly enough to read. | The picture shows roots and little moss. The flooded room needs an order the walker can read. |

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

## Settled differences and rejected directions

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 538:

> The World Layout is ruled and final. Its rulings are layout calls. None changes the story, a room's purpose or a creature. Beside the settled points, `world/layout.json` carries these, its fifth pass included (the manager's call, Dec 2, 2026):

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 544:

> - The spider fight at the near end of the hall of roots.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 548:

> Differences the layout leaves against the pictures. On each, the picture is a target for the look and not for the thing named. `world/layout.json` lists all nine under `differences`, and it wins over this list:

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 551:

> - `S07`: the height of the camera.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 552:

> - `S08`: the height of the camera. It is the same camera as `S07`.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 553:

> - `S13`: the height of the camera, and where the round door is. The picture shows the round door at the end of the hall. The door is at the gate, behind this camera, and the glare of the closing door is seen from the log run.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 581:

> Not taken in the outline, and still Brandon's to change ("Choices that are yours" in the outline; the kit's own answer stands until he says otherwise):

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 584:

> - A different creature in place of the spider, or none. The kit's answer: one giant spider in the hall of roots.

`kit/06-ASSETS.md`, Settled differences, line 83:

> - `S07`: not a target for the camera height. The camera that lines the picture up stands 0.3 over the floor with a wide lens; held at eye height it does not line up.

`kit/06-ASSETS.md`, Settled differences, line 84:

> - `S08`: not a target for the camera height. It has the camera of `S07`.

`kit/06-ASSETS.md`, Settled differences, line 85:

> - `S13`: not a target for the camera height or for where the round door is. It has the camera of `S07`. The picture shows the round door at the end of the hall; the door is at the gate, behind this camera, and the glare of the closing door is seen from the log run.

`world/layout.json`, `differences`:

> 07 (weak pass): look target only for the camera height. The solve puts it 0.3 m over the floor with a wide lens; held at eye height it does not pass.

`world/layout.json`, `differences`:

> 08 (weak pass): look target only for the camera height. The solve puts it 0.3 m over the floor with a wide lens; held at eye height it does not pass. Same camera as 07.

## The addenda that name the unit

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 68:

> Rule 10. Where the spider lands. No point moves: its rest is [0, 4.5, -27.0], and it lands straight under it, 1.4 m ahead of the walker's stop at the cut webs ([0, 0, -25.6]). So that it does not land on a walker who stands there:

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 70:

> - It drops when both hold: the webs are cut into, and the walker stands 2.5 m or more from the place it lands on, seen from above. The 2.5 m governs. On the axis that is z -24.5 or nearer the entrance.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 71:

> - Until then it is up in the webs, in plain sight, and the webs strain: cue C10 goes off where the build sets it off now, when the table comes to the state of the cut webs, and cue C11 goes with the landing. The performer backs away at once, so for him C10 still comes just before the drop, as its row has it.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 72:

> - There is no time-out, and that is meant. A walker who stays at the webs waits under a spider that does not drop, and the way on is shut. When he steps back, it drops. Whether the strain sounds again while he stays is the builder's.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 73:

> - The 2.5 m is the fight's own distance in the layout (the walker at z -16.0, the spider at z -18.5). The builder takes it from where the build already holds that distance, and logs the reading.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 74:

> - After a set-back (`kit/02-SUBJECT.md`, line 292) both hold: it drops again not under 1 s after the walker's return, and not before he stands 2.5 m off.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 75:

> - The 2.5 m is tested when the drop starts. A walker who comes back under it while it falls is the builder's to settle, and logged. The rule asks no wall for it.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 76:

> - The way on stays shut until the fight is over and the spider has fallen (the table's state `roots.fallen`; `kit/02-SUBJECT.md`, line 230), as the path has it: "Through the cut webs" comes after the fight. If the build's table opens the webs with the cut, the builder holds them shut for the body until then, and logs it.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 77:

> - The performer goes back up the hall as the path has it, so in the film the spider lands in full view, 2.5 m off or more.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 78:

> - In the layout, two notes of area 6 are read with this rule and are not rewritten: the fourth path point's ("Cut into the webs (4 s). The spider drops.") and the one of "The spider" under `obstacles`.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 79:

> - In the build's own files the builder brings the drop in line where the build states it: in `src/walk/WALK.md`, the line that begins "Webs and the spider's drop" and the line that begins "The spider, as the walker comes to `roots.cutWebs`", with what those lines are made from; the head of `src/creatures/spider/system.ts`; and the note of `walk.build.spiderDropAfterReturnSeconds`, if it says otherwise.

`kit/addenda/008-the-layouts-sixth-pass.md`, What it changes, line 133:

> - `kit/02-SUBJECT.md`, lines 101 and 292, and two notes of area 6 of the layout (the fourth path point's, and the one of "The spider" under `obstacles`): read with rule 10.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change, line 29:

> Rule 4. Webs across the far end. Area 6, "The hall of roots"; the solid "Webs across the far end".

`kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change, line 31:

> - New value: `size` is [5.0, 5.0, 0.3] (it was [4.0, 5.0, 0.3]). It now spans the full 5.0 m width of the hall between the walls. Its `note` is updated.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change, line 32:

> - The three points below are carried in from the manager's mail to the lead of 6:24 AM MT, Dec 3, 2026, in its own words.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change, line 33:

> - The stand-in: "Until the layout says so, the build holds the way shut with a named stand-in solid from wall to wall, at the webs' own place and height." With this pass the layout says so.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change, line 34:

> - The cut: "nothing else of it moves, and the cut stays on the axis."

`kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change, line 35:

> - The dressing: "Dressed in Phase 4, the thick sheet in the middle stays 3 to 4 m wide, as the inventory has it, and thinner sheets and anchor strands run from its edges to both walls, behind the hanging roots. They stop the body like the rest."

`kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed), line 96:

> Rule 10. The spider's rest, the cut-webs cue, and minor path notes.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed), line 98:

> - The spider's rest stays where the layout has it. At the cut webs it hangs 64 degrees above a level gaze, and 49 degrees at 2.5 m, STATED by the build (its mail of 6:47 AM MT, Dec 3, 2026). MEASURED by the manager, by script, with the eye at 1.65 m (`eye_height_m`): 63.8 and 48.7 degrees. The lead's reading stands: the performer looks up at the strain.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed), line 99:

> - Addendum 008, rule 10, on the walker at the cut webs: until the drop the spider is up in the webs, in plain sight. The webs' strain is cue C10, which goes off once, "when the table comes to the state of the cut webs". It drops when the webs are cut into and the walker stands 2.5 m or more from the place it lands on. Whether the strain sounds again while he stays is the builder's. Read by the manager, the strain is what tells a walker at the cut webs to step back; addendum 008, rule 10, does not say so in words. `kit/02-SUBJECT.md` line 230 ("Step back, then hit it") is the fight's line, after the drop, and is not that cue. Addendum 008, rule 10, stands as written. The reading rules nothing.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed), line 100:

> - "Fallen branch across the planks" (area 2, "The boardwalk") and "Sunken plank on the path" (area 2a, "The crossing") lie on the path by design. No mail of the build raised them: they come from the manager's own reading of the layout.

`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part B · A view and a rule in words, line 47:

> Rule 7. A part that an addendum ends. Names: `parts/PARTS.json`; `kit/05-ARCHITECTURE.md`, line 141; `kit/03-METHOD.md`, line 69.

`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part B · A view and a rule in words, line 49:

> - Line 141 stands. No row leaves the register.

`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part B · A view and a rule in words, line 50:

> - A part ends only where an addendum of the manager's ends it by name. The build ends none by its own word; where it holds that a part has no place any more, the lead asks.

`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part B · A view and a rule in words, line 51:

> - The row of an ended part stays as it last stood and carries the mark `ended`, with the addendum, its rule, and the commit at which the last of the part left the drawing, the solids and the code. `npm run parts` writes the mark from the `parts.json` beside the folder's drawing, as it writes every row. How the row carries the three is the tools' to shape.

`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part B · A view and a rule in words, line 52:

> - Ended rows are counted apart, as `ended` in `counts`, and in no state's count. Where the kit asks that every part be `built` or `fallback`, or that no part be a `stand-in` (`kit/07-QUALITY-BAR.md`, line 40; `kit/09-QA-GAUNTLET.md`, lines 59 and 130), an ended row is passed over.

`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part B · A view and a rule in words, line 53:

> - The parts check lets the mark stand only when the addendum it names lies in `kit/addenda/` and ends the part by name, no file draws the part or stops a body with it, and the `standins` view flags no pixel of it. Otherwise the check fails. A stand-in that still stands is never passed by this mark.

`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part B · A view and a rule in words, line 54:

> - This rule ends two parts of the unit `roots` by name, as rule 4 of addendum 009 meant: the two rows whose names begin "STAND-IN to the wall: Webs across the far end". Their marks name this rule.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part A · The layout's ninth pass, line 9:

> Rule 1. Area 6, "The hall of roots"; the fire "Gap high in the right wall".

`kit/addenda/014-the-layouts-ninth-pass.md`, Part A · The layout's ninth pass, line 11:

> - New `p`: [2.9, 2.72, -18.05], the centre of the void of the same name. It was [2.9, 5.4, -17.5].

`kit/addenda/014-the-layouts-ninth-pass.md`, Part A · The layout's ninth pass, line 12:

> - New `note`: "Comes in through the void of the same name and slants down to the left and toward the entry. Bright patch about 0.9 m long on the floor near (0.35, 0, -16.95), ESTIMATED from picture 07 (ninth pass, addendum 014)."

`kit/addenda/014-the-layouts-ninth-pass.md`, Part A · The layout's ninth pass, line 13:

> - MEASURED by a reader of the manager, with the layout's solved camera of picture 07: the middle of the opening's bright core falls on the wall's inner face at y 2.63, z -18.04, inside the void. The old point lies above the frame. `S08` has the same opening, shaft and patch.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part A · The layout's ninth pass, line 14:

> - ESTIMATED by the same reader from `S07`: the patch lies on the floor at x -0.1 to 0.8, z -17.2 to -16.7. It is about 0.9 m long; the old note had about 2 m.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part A · The layout's ninth pass, line 15:

> - Both come from `S07` by its solved camera, as the void's place did. `differences` has that camera as a weak pass. So the note's figures are a start: the builder aims the light by the still beside `S07` (`kit/03-METHOD.md`, line 192) and logs the direction.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part A · The layout's ninth pass, line 16:

> - Through the void's whole box, 1.0 m tall in a wall 0.8 m thick, a straight beam that falls from `p` to the patch passes as a band 0.147 m high. It lays no patch 0.9 m long. STATED by the build's lead, Dec 3, 2026, 6:56 PM MT; MEASURED by a helper of the manager from the layout's points.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part A · The layout's ninth pass, line 17:

> - So the edge that cuts this shaft is the void's edge on the wall's inner face, at x 2.5. Line 192 has the shaft "cut by the opening's own edge". The wall's thickness behind that face cuts nothing of the light. Cut so, a beam lays a patch 0.8 to 0.9 m long across the hall (MEASURED by the same helper). Along the hall the opening is 1.0 m wide, and the reader has the patch at 0.5 m: there the builder shapes the shaft by the still. Rule 5 has roots in front of the gap, and line 192 has the light cut by what hangs in it. How the build cuts the shaft is the builder's, logged.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part A · The layout's ninth pass, line 19:

> Rule 2. The slot over it is no opening. "Right wall, upper, near" and "Right wall, upper, far" leave a slot at z -18 to -17, from y 4.9 to 6.5. It lies behind courses 2 and 3 of the vault on the right, and no light comes in through it. Both boxes stay as laid. The `note` of "Right wall, upper, near" says so.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part A · The layout's ninth pass, line 21:

> Rule 3. `kit/03-METHOD.md`, line 192, is read with rule 1. It has the gap "at [2.9, 5.4, -17.5]", its patch "near [0.6, 0, -17.5]" and "a fall of about 67 degrees". By this pass the gap is at the fire's new `p`, its patch lies near [0.35, 0, -16.95], and the fall is about 44 degrees from `p`. From the wall's inner face, where rule 1 has the cutting edge, it is about 47: the manager's mail of Dec 3, 2026, 6:21 PM MT had that figure. Cut on that face, a light that falls at about 47 degrees lays the patch across the hall within about 0.1 m of where `S07` has it. One that falls as from `p` lays it about 0.4 m further left. Both are MEASURED by a reader of the manager from the layout's points. That line's point stands: the pictures' shafts fall far steeper than the site sun, and the site sun's direction is not used inside. The builder aims the light and logs the direction.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part B · The roots on the hall's walls and floor, line 33:

> Rule 5. Names: `S07`, `S08`, `S13`; the solids "Hanging roots, thick, near left", "Hanging roots, thick, right (over the murals)", "Murals on the right wall" and "Roots sprawling over the floor on the path"; addendum 009, line 112; `kit/02-SUBJECT.md`, line 100.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part B · The roots on the hall's walls and floor, line 35:

> - The two thick solids stay where they are laid, with their cut and the murals behind the right one. `S07` does not speak against them. MEASURED by a helper of the manager, by script, with its solved camera: the frame holds 1.0 percent of the left box and 7.2 percent of the right one. Its edges meet the wall faces at z -17.1 on the left and z -17.25 on the right.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part B · The roots on the hall's walls and floor, line 36:

> - What `S07` shows down both wall faces further up the hall is dressing by the picture. Line 112 of addendum 009 allows three dressed meshes that pass their solids "so long as the walker's path stays clear". This rule allows the hall's dressing on the same condition.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part B · The roots on the hall's walls and floor, line 37:

> - It is not cut and carries no state. It stops no body. A thick trunk at the wall may stop the body where the builder finds that right, logged, with the path, the murals' stop and the fight's ground clear. The fight's ground is the floor between the walker's stop at z -16.0 and the spider's place at z -18.5 (`path`, index 4), and the spider's way up the hall to that place. It is as wide as the spider's legs reach.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part B · The roots on the hall's walls and floor, line 38:

> - Where, from `S07` by the reader of rule 1: the places are MEASURED on the wall faces, the counts are ESTIMATED. Left face, z -17.1 to -19.0: 5 to 6 thick trunks and 25 to 30 thin, a flare of 0.3 to 0.6 m at the floor. Right face, to z -18.6: 3 to 4 thick and 8 to 10 thin, in front of the gap, feet on the plinth that `S07` shows. Both masses run from the floor to above the frame.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part B · The roots on the hall's walls and floor, line 39:

> - On the right face the dressing starts at z -17.6, where the solid over the murals ends. Nothing that is not cut hangs before the murals. `S07` has that face from z -17.25: what it shows from there to z -17.6 is read as the solid's far end, cut with it.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part B · The roots on the hall's walls and floor, line 40:

> - The figures are a start, as the note's are in rule 1: the still beside `S07` decides. The 0.3 to 0.6 m is the reader's estimate of the flare and no bound. STATED by the lead, Dec 3, 2026, 7:32 PM MT, as MEASURED by its builder: the left strands reach 1.146 m from the wall's face. That stands while the path, the murals' stop and the fight's ground are clear. By the layout's figures they clear the spider's legs at z -18.5 by 0.05 m (MEASURED by a reader of the manager; the leg span of about 2.6 m is the layout's estimate).

`kit/addenda/014-the-layouts-ninth-pass.md`, Part B · The roots on the hall's walls and floor, line 41:

> - Also: at "Square pier, right 2", 8 to 10 strands twisting into one trunk, against the pier and down to the floor. Left face, z -19.8 to -22.5: 3 to 5 clinging roots, to about 4.3 m up. In `S07` 4 to 6 loose thin strands hang in front of "Square pier, left 2" and end 1.3 m or more up. How far before the pier they hang is UNKNOWN.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part B · The roots on the hall's walls and floor, line 42:

> - It runs on from each solid's far end without a gap, against the wall. Wall blocks show between its trunks, so that it does not read as a curtain to cut. In front of the gap it lets the shaft through as `S07` shows. What hangs on the walls at z -14 to -17 no approved picture shows: that stretch is the builder's, dressed in the same way, with nothing uncut before the murals.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part B · The roots on the hall's walls and floor, line 43:

> - The painted blocks that `S07` shows on the right face past the murals' far end, to z -18.7, are the wall's surface. The order of the rings is painted on "Murals on the right wall" alone (line 100).

`kit/addenda/014-the-layouts-ninth-pass.md`, Part B · The roots on the hall's walls and floor, line 44:

> - The roots over the floor. STATED by the lead in the same mail, as MEASURED by its builder: as laid, the box of "Roots sprawling over the floor on the path" hides the gap's patch from the camera of picture 07, where `S07` has bare floor. MEASURED by a helper of the manager too, by script: from that camera the box hides the whole patch.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part B · The roots on the hall's walls and floor, line 45:

> - That solid is laid by the picture too. By the reader, `S07` has 4 to 5 roots running from the foot of the left wall's roots over the floor to about x -0.1 at z -16.2 (ESTIMATED). The floor under the patch stays bare, and nothing of them hides the patch from the camera of picture 07. By the same helper's sum the sight line to the patch's near left corner crosses z -16.2 at x -0.05: roots that end at x -0.1 there clear it by 0.05 m. Both ends of that sum are ESTIMATED, so it is no leave and no bound: the still beside `S07` decides.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part B · The roots on the hall's walls and floor, line 46:

> - Its box stays in the layout as a start, and its `note` says so. A later pass lays the box as built. Until then, what the walker's feet meet there is the builder's, logged. The part keeps its name and its row. If a check of the build's stands against that, the lead says so in one `FOR THE MANAGER:` line.

`kit/addenda/014-the-layouts-ninth-pass.md`, Part B · The roots on the hall's walls and floor, line 47:

> - The hall's width stands at 5 m: it is settled by SP4 (`kit/02-SUBJECT.md`, line 66), and the layout beats a size read off a picture. Read on the floor near its camera, `S07` has the foot of the right wall's plinth 0.9 to 1.1 m from the axis (MEASURED by the reader of rule 1). The layout has the wall's face at 2.5 m and no plinth. That plinth is dressing too, as a thick trunk is in this rule: how far it stands out is the builder's, by the still beside `S07`. `differences` stays 9.

`kit/addenda/014-the-layouts-ninth-pass.md`, What it changes, line 79:

> - No other kit file. `kit/03-METHOD.md`, line 192, is read with rule 3. `kit/02-SUBJECT.md`, line 169, has the patch "ESTIMATED 2 m long", and so have its copies, `kit/sheets/hands.md`, line 245, and `kit/sheets/spider.md`, line 131: they are read with rule 1. The inventory is not touched (addendum 005, rule 17).

## Its area in `world/layout.json`

Copied from `world/layout.json` by the script so that the sheet can be read; the layout stays the source and wins (`kit/02-SUBJECT.md`, The route, line 47).

The area:

```json
{
  "id": "6",
  "name": "The hall of roots",
  "bounds": {
    "min": [
      -3.3,
      -0.3,
      -28.0
    ],
    "max": [
      3.3,
      6.9,
      -13.0
    ]
  },
  "note": "Straight hall on the axis, 15 long, 5 wide (CHOSEN from 4 to 5.5), 6.5 to the crown. Floor y 0. Escape: blocks fall from the roof, water bursts in through both side walls about 2.5 to 3 m up, floor awash; per ruling the round door is not here. The torrents' heights, three things kept apart (addendum 021, Dec 13, 2026; nothing here is settled, and the two heights in the sentence before stand as they stood): (a) BUILD, MEASURED from public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb (sha256 3ed582af3bf140d4c6e73be9ebcda83fec282527725530616612bebcd78c8327, last changed at commit 3c6808673): the left burst's box y 0.000 to 2.993 and its lip y 2.480 to 2.993; the right burst's box y 0.000 to 2.992 and its lip y 2.483 to 2.992; the lips lie on the planes x -2.7 and x 2.7. Two planes were used in the sums under (c): 2.5, the wall's face, by the builder's sum; 2.7, the lips' plane, by the deputy's sum. (b) PICTURE: the heights of the two bursts in S13 are written in no file: UNKNOWN. (c) ESTIMATE, bound 0.64 m: 1.5 to 2.0 m up, summed from where one reader placed the two bursts in S13. The doubt: the tops of the boxes that reader gave lie at 1.9 to 2.75 m, so if a lip is its burst's top, this band is too low.",
  "unit": "roots",
  "floor_y": 0,
  "floor_note": "floor slabs",
  "water_level_y": null,
  "water_note": "Dry on the way in."
}
```

`solids` (36):

```json
{"name": "Floor slabs", "kind": "floor", "shape": "box", "centre": [0.0, -0.15, -20.5], "size": [5.0, 0.3, 15.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Left wall", "kind": "wall", "shape": "box", "centre": [-2.9, 3.25, -20.5], "size": [0.8, 6.5, 15.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Right wall, lower", "kind": "wall", "shape": "box", "centre": [2.9, 2.45, -20.5], "size": [0.8, 4.9, 15.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Right wall, upper, near", "kind": "wall", "shape": "box", "centre": [2.9, 5.7, -15.0], "size": [0.8, 1.6, 4.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Ninth pass (addendum 014): the slot between this box and \"Right wall, upper, far\", at z -18 to -17, is no opening. It lies behind the vault's courses and no light comes in through it. The gap is the void \"Gap high in the right wall\"."}
{"name": "Right wall, upper, far", "kind": "wall", "shape": "box", "centre": [2.9, 5.7, -23.0], "size": [0.8, 1.6, 10.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Gap high in the right wall", "kind": "void", "shape": "box", "centre": [2.9, 2.72, -18.05], "size": [0.8, 1.0, 1.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "1 across (inventory). A second shaft comes in here and lands on the floor mid hall. Placed from picture 07 by its solved camera, so it is not a check on that camera."}
{"name": "Stepped vault, course 1, left", "kind": "ceiling", "shape": "box", "centre": [-2.2, 4.415, -20.5], "size": [0.6, 0.83, 15.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Stepped stone vault, crown at 6.5 (CHOSEN from 6 to 7)."}
{"name": "Stepped vault, course 1, right", "kind": "ceiling", "shape": "box", "centre": [2.2, 4.415, -20.5], "size": [0.6, 0.83, 15.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Stepped vault, course 2, left", "kind": "ceiling", "shape": "box", "centre": [-1.9, 5.245, -20.5], "size": [1.2, 0.83, 15.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Stepped vault, course 2, right", "kind": "ceiling", "shape": "box", "centre": [1.9, 5.245, -20.5], "size": [1.2, 0.83, 15.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Stepped vault, course 3, left", "kind": "ceiling", "shape": "box", "centre": [-1.6, 6.075, -20.5], "size": [1.8, 0.83, 15.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Stepped vault, course 3, right", "kind": "ceiling", "shape": "box", "centre": [1.6, 6.075, -20.5], "size": [1.8, 0.83, 15.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Vault crown, entry end", "kind": "ceiling", "shape": "box", "centre": [0.0, 6.7, -17.25], "size": [1.4, 0.4, 8.5], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Vault crown, middle", "kind": "ceiling", "shape": "box", "centre": [0.0, 6.7, -24.75], "size": [1.4, 0.4, 2.9], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Near hole in the roof", "kind": "void", "shape": "box", "centre": [0.3, 6.7, -21.95], "size": [1.4, 0.4, 1.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "1.5 to 2 across (inventory). Its place along the hall is CHOSEN from picture 07. Placed from picture 07 by its solved camera, so it is not a check on that camera."}
{"name": "Hole in the roof above the webs", "kind": "void", "shape": "box", "centre": [0.0, 6.7, -27.1], "size": [1.4, 0.4, 1.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Far wall, left of the way on", "kind": "wall", "shape": "box", "centre": [-1.85, 3.25, -28.3], "size": [1.3, 6.5, 0.6], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "No picture shows what is behind the webs."}
{"name": "Far wall, right of the way on", "kind": "wall", "shape": "box", "centre": [1.85, 3.25, -28.3], "size": [1.3, 6.5, 0.6], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Far wall, above the way on", "kind": "wall", "shape": "box", "centre": [0.0, 4.95, -28.3], "size": [2.4, 3.1, 0.6], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Entry wall, left of the way in", "kind": "wall", "shape": "box", "centre": [-1.875, 3.25, -12.7], "size": [1.25, 6.5, 0.6], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "The join to the log run is not pictured."}
{"name": "Entry wall, right of the way in", "kind": "wall", "shape": "box", "centre": [1.875, 3.25, -12.7], "size": [1.25, 6.5, 0.6], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Entry wall, above the way in", "kind": "wall", "shape": "box", "centre": [0.0, 4.85, -12.7], "size": [2.5, 3.3, 0.6], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Square pier, left 1", "kind": "pillar", "shape": "box", "centre": [-2.35, 2.0, -15.0], "size": [0.3, 4.0, 0.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "0.8 wide (inventory), 0.3 proud (CHOSEN). Ripple-ring reliefs on the left ones."}
{"name": "Square pier, left 2", "kind": "pillar", "shape": "box", "centre": [-2.35, 2.0, -19.5], "size": [0.3, 4.0, 0.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Square pier, left 3", "kind": "pillar", "shape": "box", "centre": [-2.35, 2.0, -24.0], "size": [0.3, 4.0, 0.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Square pier, right 1", "kind": "pillar", "shape": "box", "centre": [2.35, 2.0, -15.0], "size": [0.3, 4.0, 0.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Square pier, right 2", "kind": "pillar", "shape": "box", "centre": [2.35, 2.0, -19.5], "size": [0.3, 4.0, 0.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Square pier, right 3", "kind": "pillar", "shape": "box", "centre": [2.35, 2.0, -24.0], "size": [0.3, 4.0, 0.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Hanging roots, thick, near left", "kind": "root", "shape": "box", "centre": [-1.7, 2.75, -15.25], "size": [1.4, 5.5, 2.5], "turn_y_deg": 0, "moves": true, "basis": "ESTIMATED", "note": "About 40 thick strands, 3 to 6 long. Cut by the walker; pieces fall."}
{"name": "Hanging roots, thin, across the hall", "kind": "root", "shape": "box", "centre": [0.0, 3.15, -20.45], "size": [4.4, 5.7, 0.3], "turn_y_deg": 0, "moves": true, "basis": "ESTIMATED", "note": "About 60 thin strands across the hall. Cut by the walker."}
{"name": "Hanging roots, thick, right (over the murals)", "kind": "root", "shape": "box", "centre": [2.05, 2.75, -16.1], "size": [0.7, 5.5, 3.0], "turn_y_deg": 0, "moves": true, "basis": "ESTIMATED", "note": "5 thick strands in front of the painted reliefs on the right wall. Cut to uncover the murals."}
{"name": "Murals on the right wall", "kind": "prop", "shape": "box", "centre": [2.475, 1.7, -16.1], "size": [0.05, 1.8, 3.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Three painted reliefs and blocks, 0.7 to 1.0 across each."}
{"name": "Roots sprawling over the floor on the path", "kind": "root", "shape": "box", "centre": [0.3, 0.05, -16.5], "size": [3.0, 0.1, 0.4], "turn_y_deg": 30, "moves": false, "basis": "ESTIMATED", "note": "About 12 in all, up to 0.12 thick; the path steps over them. Ninth pass (addendum 014): this box is a start. The roots are laid by picture 07, where 4 to 5 run from the left wall's roots over the floor to about x -0.1 at z -16.2 (ESTIMATED), and the floor under the gap's bright patch stays bare."}
{"name": "Webs across the far end", "kind": "prop", "shape": "box", "centre": [0.0, 2.5, -27.05], "size": [5.0, 5.0, 0.3], "turn_y_deg": 0, "moves": true, "basis": "ESTIMATED", "note": "5 wide (seventh pass: spans the full 5 m hall between the walls; inventory read 3 to 4), 5 high. Cut into by the walker."}
{"name": "Web sheets on the left wall", "kind": "prop", "shape": "box", "centre": [-2.4, 2.5, -20.0], "size": [0.2, 4.0, 4.0], "turn_y_deg": 0, "moves": true, "basis": "ESTIMATED", "note": "Picture 08."}
{"name": "Giant spider", "kind": "prop", "shape": "box", "centre": [0, 4.5, -27.0], "size": [1.2, 0.8, 1.7], "turn_y_deg": 0, "moves": true, "basis": "ESTIMATED", "note": "Body about 1.2 wide, leg span about 2.6 (read from picture 08; the design study was not opened). Rest: in the webs at the far end, 4.5 up. Travel: drops 4 m to the floor, then comes up the hall about 8.5 m to the fight place at z -18.5 (picture 08). Rears before each strike. The walker's fight stop is at z -16.0, 2.5 m before it.", "travel": [0, -3.9, 8.5]}
```

`openings` (2):

```json
{"name": "From the log run", "centre": [0, 1.6, -13.0], "width": 2.5, "height": 3.2, "leads_to": "5", "basis": "CHOSEN"}
{"name": "Way on behind the webs", "centre": [0, 1.7, -28.0], "width": 2.4, "height": 3.4, "leads_to": "7", "basis": "CHOSEN"}
```

`doors` (2):

```json
{"name": "From the log run", "p": [0, 1.6, -13.0], "width": 2.5, "height": 3.2, "from_unit": "roots", "to_unit": "logrun"}
{"name": "Way on behind the webs", "p": [0, 1.7, -28.0], "width": 2.4, "height": 3.4, "from_unit": "roots", "to_unit": "flooded"}
```

`path` (7):

```json
{"p": [0, 0, -14.6], "stop_s": 6, "note": "Cut the hanging roots on the right (6 s)."}
{"p": [0.8, 0, -16.0], "stop_s": 5, "note": "Hold the lantern up to the murals (5 s)."}
{"p": [0, 0, -20.0], "stop_s": 2, "note": "Cut through the thin roots (2 s)."}
{"p": [0, 0, -25.6], "stop_s": 4, "note": "Cut into the webs (4 s). The spider drops."}
{"p": [0, 0, -16.0], "stop_s": 25, "note": "Back up the hall as the spider comes, to the near end by the murals. Fight: it rears, step back, hit it; three or four hits (25 s). The spider stands at z -18.5, 2.5 m off (picture 08)."}
{"p": [0, 0, -27.0], "stop_s": 0, "note": "Through the cut webs."}
{"p": [0, 0, -28.0], "stop_s": 0, "note": ""}
```

`fires` (3):

```json
{"name": "Near hole in the roof of the hall", "p": [0, 6.7, -22.4], "state": "sun shaft", "note": "One shaft straight down the middle of the hall."}
{"name": "Gap high in the right wall", "p": [2.9, 2.72, -18.05], "state": "sun shaft", "note": "Comes in through the void of the same name and slants down to the left and toward the entry. Bright patch about 0.9 m long on the floor near (0.35, 0, -16.95), ESTIMATED from picture 07 (ninth pass, addendum 014)."}
{"name": "Hole in the roof above the webs", "p": [0, 6.7, -27.1], "state": "sun shaft", "note": "A soft glow through the webs."}
```

`cameras` (2):

```json
{"picture": "references/drafts/scene-round-1/Swamp Temple Expedition - SR1 07 Hall of Roots - 2720x1530.png", "scene": "07 The hall of roots", "picture_size": [2720, 1530], "p": [0.075, 0.275, -15.086], "look_at": [-0.107, 1.506, -19.928], "vfov_deg": 58.84, "fit": "MEASURED over 5 points: mean 24 px (0.9 percent of width), worst 47 px (1.7 percent) at far end floor left. Passes. Placed from this picture, not a check on it: near roof hole. Placed from this picture, not a check on it: gap high in the right wall.", "fit_numbers": {"points": 5, "mean_px": 24.2, "worst_px": 47.4, "mean_pct": 0.89, "worst_pct": 1.74, "passes": true}, "hidden": ["Hanging roots, thin, across the hall"], "note": "The thin curtain of roots across the hall is left out of the grey view; the picture sees through it. The solve puts this camera low (about 0.3 m over the floor) with a wide lens. Held at eye height it does not pass (worst 161 px). Only five fixed points."}
{"picture": "references/drafts/scene-round-1/Swamp Temple Expedition - SR1 08 Spider - 2720x1530.png", "scene": "08 The spider", "picture_size": [2720, 1530], "p": [0.075, 0.275, -15.086], "look_at": [-0.107, 1.506, -19.928], "vfov_deg": 58.84, "fit": "Takes the solved camera of picture 07. MEASURED: the right wall of this picture sits 0 px across and 0 px up or down from where 07 has it (match score 1.00). Fit of 07: mean 24 px, worst 47 px (1.74 percent of width). Passes.", "fit_numbers": {"same_as": "07", "wall_shift_px": [0, 0], "mean_px": 24.2, "worst_px": 47.4, "mean_pct": 0.89, "worst_pct": 1.74, "passes": true}, "hidden": ["Hanging roots, thin, across the hall"], "note": "The thin curtain of roots across the hall is left out of the grey view; the picture sees through it. The solve puts this camera low (about 0.3 m over the floor) with a wide lens. Held at eye height it does not pass (worst 161 px). Only five fixed points."}
```

`obstacles` (1):

```json
{"name": "The spider", "start_point": [0, 0, -25.6], "start_unit": "roots", "faces": [0, 0, -1], "basis": "CHOSEN", "note": "A walker beaten by the spider is set back to the cut webs, where the fight starts. The spider is whole again, back up in the webs, and drops again a beat (not under 1 s, set and logged by the builder) after the walker's return; hits landed before do not count. What was cut stays cut. The fight itself is 9.6 m back up the hall: the walker at z -16.0, the spider at z -18.5."}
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
- `kit/03-METHOD.md`, The parts register and fallback chain; The places; Fog and sun shafts; The creatures; Rooms that break; The performer; Words in the world; Where image generation and other tools help.
- `kit/04-LOOK.md`, 2. What sells the subject; 3. The light; 4. The lens and camera; 5. Exposure, tone and colour.
- `kit/05-ARCHITECTURE.md`, The config; The state; The frame interface.
- `kit/06-ASSETS.md`, The scene pictures and the thing pictures; Settled differences.
- `kit/07-QUALITY-BAR.md`, Machine checks; Measures; Judged views; Until the sets exist; R3 · Surface and detail; R9 · Alive (the creatures and the performer).
- `kit/08-BUILD-ORDER.md`, Phase 2 · Engine and blockout; Phase 3 · The look sample (quality team); Phase 4 · The remaining units.
- `kit/09-QA-GAUNTLET.md`, The product; The picture.
- `kit/12-SOUND.md`, 8. In the world.
- `kit/addenda/006-a-status-and-its-turn-cue-list.md`, Part C · The cue list of Swamp Temple Expedition, and three readings.
- `kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words; What it changes; How the Builder logs this.
- `kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change; Part B · Rules in words (no data changed); Why it exists.
- `kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part B · A view and a rule in words.
- `kit/addenda/014-the-layouts-ninth-pass.md`, Part A · The layout's ninth pass; Part B · The roots on the hall's walls and floor.
- `world/layout.json`, area 9, `obstacles` and `changes`: the hall of roots in the escape.
- `kit/sheets/spider.md`: the sheet of the unit `spider`, whose area is 6 too (`config/showcase.json`, `units.spider.area`).
