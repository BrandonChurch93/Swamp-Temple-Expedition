# The sheet of the unit `spider`

This sheet gathers what the kit says of this one unit, each line with its file and heading. It adds nothing: where the sheet and a kit file differ, the kit file is the plan (`kit/05-ARCHITECTURE.md`, Folders; `AGENTS.md`, Memory). It is made again after any addendum that names the unit, and read at the start of every task on the unit and after a compaction (`kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units). It is written by a script that copies each line from its file by its number; a quoted line is the kit's own, word for word. A line is copied where it names the unit by its name.

## The unit in the config

`config/showcase.json`, `units.spider` (without `build`, the build's own numbers):

```json
{
  "name": "The spider",
  "area": "6",
  "lookSample": false,
  "what": "the giant spider of the hall of roots: its body and hair, its drop from the webs, rearing, striking, flinching from lantern light, falling",
  "keys": [
    "S08",
    "T-E"
  ],
  "pending": []
}
```

`config/showcase.json`, `creatures.spider` (without `build`, the build's own numbers):

```json
{
  "name": "the giant spider",
  "unit": "spider",
  "area": "6",
  "pictures": [
    "S08",
    "T-E"
  ],
  "howMany": 1,
  "size": "ESTIMATED 3 to 4 m across the legs as it stands reared, body about 1 m across (World Inventory); world/layout.json wins. Settled (SP4), from world/layout.json: body 1.2 m across, leg span about 2.6 m.",
  "does": [
    "drops out of the webs when they are cut into",
    "comes up the hall after the walker, who backs to the near end by the murals: the fight is there, the walker at z -16.0 and the spider at z -18.5, 2.5 m off, as S08 has it",
    "rears before each strike",
    "strikes",
    "stands off between a strike and its next rear: it holds low and still, facing the walker",
    "flinches from lantern light",
    "falls after the last hit"
  ],
  "foughtWith": "the machete",
  "hitsToFall": "three or four",
  "standOffSeconds": 2.5,
  "standOffNote": "The seconds the spider stands off between a strike and its next rear (kit/addenda/006, rule 11; cue C13). The build's own number, a starting number, free to tune (the manager's word, Dec 3, 2026). Its reason: it holds the whole of the cue of the stand-off as the sound list has it, and leaves the walker, who has stepped back, the time to step in at walk.walkSpeedMps and land one swing. The walk's table carries it on the beat of that line of `does`.",
  "ifItGetsTheWalker": "the picture flashes and the walker is set back to the cut webs, where the fight starts ([0, 0, -25.6] in world/layout.json). The spider is whole again, back up in the webs, and drops again a beat after the walker's return: not under 1 s, set and logged by the builder. Hits landed before do not count. What was cut stays cut. The fight itself is 9.6 m back up the hall, the walker at z -16.0 and the spider at z -18.5",
  "never": [
    "shows a health bar or a number",
    "ends the experience",
    "leaves the hall of roots",
    "makes a sound a real animal's body does not make: no roar, no scream"
  ]
}
```

## The world and subject

`kit/02-SUBJECT.md`, The world and subject, line 15:

> Inside: a corridor where spiked logs swing across on ropes; a long hall hung with roots, with murals behind them and one giant spider in the webs at its far end; a flooded room where stone heads hold rings to pull, one of them under the surface among fish and sunken statues; a small side room with the last explorer's bones and journal; and at the heart a chamber open to the sky, where a giant tree has grown through the altar and holds a jade idol in its roots. Taking the idol floods the temple. The walker runs back out through the same rooms as they fill and fall, gets through the round door as it rolls shut, reaches the boat, and looks back as the temple sinks.

`kit/02-SUBJECT.md`, The world and subject, line 41:

> - Consistency: one place, one evening, one way in and the same way out. A room is the same room on the way out as on the way in, with what the walker did to it still done: cut vines stay cut, a dropped log stays down, the round door stays open until the flood rolls it shut. There is one big alligator on the way in, one giant spider and one idol. The tools are the same things from the first minute to the last, and they look the same in every area. Time only goes forward: last light at the landing, the last sunlight in the heart, dusk and the first stars at the end.

## The route

`kit/02-SUBJECT.md`, The route, line 66:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 6 | The hall of roots | 07, 08, 13 | ESTIMATED 15 m long (12 to 15, camera to the webs, depends on the lens), 5 m wide (4 to 5.5), 6.5 m high to the vault crown (6 to 7). What is behind the webs: not settled. Settled (SP4), from `world/layout.json`: 15 m long, 5 m wide, 6.5 m high. | A long straight hall under a stepped stone vault, two holes in the roof, roots hanging like curtains, webs across the far end. Murals (outline: under moss; inventory: painted reliefs showing between roots, little moss). Square piers, pale mushrooms, wet floor. Settled (SP8): hanging roots, not moss, cover the murals. | Cut roots fall and uncover the murals. Cutting the webs makes the spider drop; it rears, strikes, flinches from lantern light, falls after three or four hits. In the escape blocks fall, water bursts through both side walls, the round door rolls shut. Ruled (the manager's call, Dec 2, 2026): the fight is at the near end of the hall, 9.6 m back from the cut webs, as `S08` has it. The round door is at the gate, not in this hall: the glare of the closing door is seen from the log run. | Cut the hanging roots to uncover the murals. Cut into the webs and the giant spider drops. It rears before each strike: step back, then hit it. Lantern light makes it flinch. Three or four good hits and it falls. |

`kit/02-SUBJECT.md`, The route, line 82:

> - Area 6: the cut webs, [0, 0, -25.6], are the set-back point of the spider. The fight itself is 9.6 m back up the hall, at its near end: the walker at z -16.0 and the spider at z -18.5, 2.5 m off, as `S08` has it.

## Mechanisms

`kit/02-SUBJECT.md`, Mechanisms, line 101:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Webs and the spider's drop | 6 | A machete cut into the webs. | The webs are cut into and the spider drops out of them. | Web mass across the far end; giant spider | 07, 08 |

`kit/02-SUBJECT.md`, Mechanisms, line 106:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Flash and set-back | 5, 6, 9. Settled (SP2): and 2a, for the fall off the broken end. | A log, the spider or the rising water gets the walker. Settled (SP2): a fall counts too. | The picture flashes and the walker is set back to the start of that one obstacle. No health bar and no game over. Ruled (the manager's call, Dec 2, 2026): in the escape each room is one obstacle: the heart, the flooded room, the hall of roots and the log run, each with its point in `world/layout.json`. | The logs; the spider; the rising water | none |

## Creatures

`kit/02-SUBJECT.md`, Creatures, line 119:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Giant spider | 1 | ESTIMATED 3 to 4 m across the legs as it stands reared, 3 to 4 m from the floor to the raised leg tips, body about 1 m across (hall taken as 5 m wide). Settled (SP4), from `world/layout.json`: body 1.2 m across, leg span about 2.6 m. | Area 6, in the webs at the far end of the hall (scene 08; thing E) | Dense brown hair, lit gold at the edges; dark curved fangs; the tarantula type (thing E, the manager's pick). | Drops out of the webs when they are cut. Rears before each strike. Strikes. Flinches from lantern light. Takes three or four good hits, then falls. If it gets the walker: flash and set back to the start of the fight. Ruled (the manager's call, Dec 2, 2026): the walker is set back to the cut webs. The spider is whole again, back up in the webs, and drops again a beat after the walker's return: not under 1 s, set and logged by the builder. Hits landed before do not count. What was cut stays cut. The fight itself is 9.6 m back up the hall, at its near end, the walker 2.5 m from the spider, as `S08` has it. |

`kit/02-SUBJECT.md`, Creatures, line 130:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: row Big alligator, "How it moves" (SP6); row Giant spider, "Size" (SP4). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: row Giant spider, "How it moves"; row Big alligator, "How many"; row Fireflies, "How it looks"; row Bats, "How it moves"; row Things that brush past under the water, "How it moves". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): row Bats, "How many"; row Bats, "Size"; row Bats, "Where"; row Bats, "How it looks"; row Things that brush past under the water, "How many"; row Things that brush past under the water, "Size"; row Things that brush past under the water, "How it looks". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, Creatures, line 132:

> Two creatures are units of their own, the big alligator (`alligator`) and the giant spider (`spider`). What each does, the hits it takes to fall and what it never does are in `creatures`. The alligator is a presence: it is seen, and it never touches the walker. There is one on the way in, the big one. In the escape there are two, the big one and one more, the two pairs of eyes of `S14`: they scatter from the wave in the water of the crossing as the boat passes (cue C05). The 3 or 4 dark shapes in the wave are logs and wreckage, not animals. The small life (the snake, the fish, frogs, fireflies, bats, insects, snails, the wading bird) belongs to the unit of the area it lives in. How a creature is made to move like an animal: `kit/03-METHOD.md`, The creatures.

## Things the walker holds or picks up

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 144:

| Thing | Where it is found | Picture | What it is for |
|---|---|---|---|
| Machete | Area 1: stuck in the top of the near mooring post, blade down, wooden grip with a cord loop. | Thing A; scene 01 | Main hand. Cuts vines, hanging roots, webs, reeds and the log ropes; the weapon against the spider. Plan Inputs (manager's reading, to be settled): a start message says to pick it up, and the way forward stays shut until it is held. |

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 145:

| Thing | Where it is found | Picture | What it is for |
|---|---|---|---|
| Lantern | Area 1: lit, hanging on the iron hook of the same mooring post. Tin hurricane lantern with a belt hook. | Thing B; scene 01 | Other hand. Lights dark places, draws insects, makes the spider flinch and the alligator's eyes shine. Clips to the belt to free a hand. Plan Inputs (manager's reading, to be settled): start message; way forward shut until held. |

## Light by area

`kit/02-SUBJECT.md`, Light by area, line 169:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 6 | Outline: the lantern is the main light inside. Inventory lists first daylight through the near roof hole: pale gold-white, one shaft straight down the middle of the hall. Settled (SP10): both. Daylight through the roof as the picture shows it, and the lantern as the walker's own light everywhere else. | Gold-white shaft through the gap high on the right, bright floor patch ESTIMATED 2 m long. Cool white glow through the webs at the far end. Warm orange on the near left roots and wall (reads as the walker's lantern, not in frame). | Lantern light makes the spider flinch. Left dark: the vault either side of the hole, the right wall below the gap, the far end behind the webs. |

## Air and surface effects by area

`kit/02-SUBJECT.md`, Air and surface effects by area: no row of the table names the unit.

## Materials

`kit/02-SUBJECT.md`, Materials, line 218:

> - Creature and body (4): Spider web; Spider hair and fangs; Bone; Alligator hide

## What the walker can do

`kit/02-SUBJECT.md`, What the walker can do, line 230:

| What the walker does | With | What answers |
| --- | --- | --- |
| Fights the spider | The machete | It rears before each strike. Step back, then hit it. After the hits in `creatures` it falls |

`kit/02-SUBJECT.md`, What the walker can do, line 231:

| What the walker does | With | What answers |
| --- | --- | --- |
| Lights dark places | The lantern, held up or on the belt | Insects are drawn to it, the spider flinches from it, the alligator's eyes shine back in it |

## How danger works

`kit/02-SUBJECT.md`, How danger works, line 268:

| Obstacle | What gets the walker | The walker is set back to |
| --- | --- | --- |
| The spider (area 6) | A strike | The cut webs, where the fight starts: [0, 0, -25.6] |

`kit/02-SUBJECT.md`, How danger works, line 292:

> The spider shows each strike before it comes: it rears first. After a set-back the spider is whole again, back up in the webs, and drops again a beat after the walker's return: not under 1 s, set and logged by the builder. Hits landed before do not count. What was cut stays cut. The fight itself is 9.6 m back up the hall from the cut webs, the walker at z -16.0 and the spider at z -18.5.

`kit/02-SUBJECT.md`, How danger works, line 298:

> Each set-back has its sound, and so has the return. `danger.causes` names the cue of each cause (`cue`), and `danger.returnCue` names the cue of the return. The cues are in `sound/cues.json` (`kit/12-SOUND.md`, 3. The list). Here: a fall off the broken end, U04; a swinging log, U03; the spider's strike, U03; the rising water in each of the four rooms of the escape, U04; the return, U05.

## The units

`kit/02-SUBJECT.md`, The units, line 398:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `spider` | The spider | 6 | Phase 4 | The spider in the webs, dropping, rearing, striking, flinching from the lantern, fallen | `S08`, `T-E` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 402:

> - The fixed stills and the clip of every unit: `kit/07-QUALITY-BAR.md`, Judged views. Every unit has a test view, `<unit>.test` in `views`. The look-sample unit also has `boardwalk.look`, at the camera of `LOOK`, beside `LOOK`. The units `roots`, `spider` and `escape` also have a walker's still each (`roots.walker`, `spider.walker`, `escape.walker`); Framing checks tells why.

## Views no picture shows

`kit/02-SUBJECT.md`, Views no picture shows, line 425:

| Area id | Views missing |
|---|---|
| 6 | 15: the murals uncovered and readable, showing the ring order; 16: the spider in the webs before it drops, and the spider fallen |

## Pieces

`kit/02-SUBJECT.md`, Pieces, line 492:

> Used once: 39 (Flat boat, Coiled mooring rope in the boat, Landing platform of the dock, Iron hook on the mooring post, Boardwalk - one run broken off at its end, Vine curtain across the boardwalk, Fallen branch across the boardwalk, Loose plank standing on end at the break, Flight of steps rising out of the water, Stone disc, Stepped temple front, Door frame: two jambs and a lintel, Round stone door with its socket, Giant tree on the temple roof, Web mass across the far end of the hall, Painted murals, Giant spider, Doorway with a carved frame in the flooded room, Carved band on the back wall of the flooded room, Far door of the flooded room, Sunken step in the flooded room, Ring head under the surface - with ring eyes, Skeleton in khaki, Bush hat, Bedroll, Rusted hurricane lantern, Journal, Tin mug, Candle stub, Giant tree of the heart, Altar, Idol, Root that grips the idol, Fluted pier, Root-wrapped pier at the near right of the heart, Puddle in front of the altar, Machete, Machete sheath, Lantern)

## Framing checks

`kit/02-SUBJECT.md`, Framing checks, line 509:

> - The walker's eyes are at `walk.eyeHeightM` above the floor the walker stands on, in every mode. A test view's camera is the layout's camera, wherever it stands. How far each stands above or below the walker's eye is MEASURED from `world/layout.json`. A low view is a test view whose camera stands more than 1 m below the walker's eye. There are three: `roots.test`, `spider.test` and `escape.test`. They share one camera, which stands 0.28 m over the floor (from `world/layout.json`), because that is where the picture's camera sits. A low view's test still is judged by R1 only (`kit/07-QUALITY-BAR.md`, The critics). Each of the three units also has a walker's still, `<unit>.walker` in `views` (`roots.walker`, `spider.walker`, `escape.walker`): the same place in plan, the same heading, the same state and the same tick as `<unit>.test`, raised to `walk.eyeHeightM` over the floor, level, `formats.captureFovDegrees` wide, at the film tier, at `formats.sceneStill`, with no picture beside it (`beside` is "none"). Each has look targets (`lookTargets`), its unit's pictures, the first of them the picture the unit's test view sits beside: `roots.walker`: `S07`, `S08`; `spider.walker`: `S08`, `T-E`; `escape.walker`: `S13`, `S14`. The critics read them for the look of the place and of the thing in it, not for the camera (the manager's call, Dec 2, 2026). Every critic but R1 judges the walker's still, and R3's crops and the texels measure read it in place of the test still. The walker's stills are for the critics and are not added to a review stop. Every other test view is judged by every critic, as any test view is, the raised ones included (`crossing.test` and `causeway.test`). At a review stop every unit is shown as its test still beside its picture; a unit with no picture at its camera is shown with its look targets beside it. No unit is passed on a still alone (the manager's call, Dec 2, 2026).

## Its views

`config/showcase.json`, `views`, the views of the unit:

`views["spider.test"]`:

```json
{
  "unit": "spider",
  "camera": "world/layout.json, the camera of S08",
  "beside": "S08",
  "state": {
    "preset": "roots.rears",
    "tick": 60,
    "note": "The lead's note n3043 of Dec 5, 2026, 3:31 PM MT: the world made anew from the walk's preset `roots.rears` (the fight: the webs cut, the walker backed to the near end of the hall, the spider down and reared before its strike) at tick 60, with the config's seed and no inputs. The walk gives ticks 24 to 89 for the reared spider (walk_builder, 3:44 PM MT, Dec 5, 2026: risen by tick 24, the strike at tick 90) and the lead rules 60. The same state and the same tick as the walker's still of its pair (views.spider.walker.state). To be checked beside its picture (S08). Before it: the preset `setback.roots.cutWebs` at tick 120. Set 3:47 PM MT, Dec 5, 2026."
  },
  "note": "A low view: the camera stands 0.28 m over the floor, more than 1 m below walk.eyeHeightM. Its still is judged by R1 only; spider.walker is judged by every other critic."
}
```

`views["spider.walker"]`:

```json
{
  "unit": "spider",
  "camera": "the place in plan, the heading, the state and the tick of spider.test, raised to walk.eyeHeightM over the floor, level",
  "fovDegrees": "formats.captureFovDegrees",
  "tier": "film",
  "format": "formats.sceneStill",
  "beside": "none",
  "state": {
    "preset": "roots.rears",
    "tick": 60,
    "note": "The world made anew from the preset, with the config's seed and no inputs, at this tick: the state and the tick of its pair (views.spider.test.state; the lead's note n2205, a pair has one state and one tick), moved with it by the lead's note n3043 of Dec 5, 2026, 3:31 PM MT, to the walk's preset `roots.rears` at tick 60: the fight, the spider down and reared 2.5 m before the walker. Before it: the preset `setback.roots.cutWebs` at tick 120. Set 3:47 PM MT, Dec 5, 2026."
  },
  "place": {
    "ofView": "spider.test",
    "note": "The place in plan and the heading of the camera of spider.test, read by code from world/layout.json (src/build/view-cameras.ts): a walker stands there, at walk.eyeHeightM over the floor, and looks straight ahead. Proposed by engine_builder on the lead's note n2160, point 1b (Dec 4, 2026, 12:30 AM MT): it stands unless the lead's next note overrules it."
  },
  "lookTargets": [
    "S08",
    "T-E"
  ],
  "note": "The walker's still of a low view. It stands at no picture's camera: lookTargets names the unit's pictures, the first of them the picture the unit's test view sits beside, read for the look of the place and of the thing in it, not for the camera. Every critic but R1 judges it; R3's crops and the texels measure read it in place of the test still. It is for the critics and is not added to a review stop."
}
```

## Its keys

`config/showcase.json`, `units.spider.keys`: `S08`, `T-E`. `units.spider.pending`: []. `keysPending`: {}.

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

`keys.T-E`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - DS S1 - 2720x1530.png",
  "now": "references/drafts/design-studies/Swamp Temple Expedition - DS S1 - 2720x1530.png",
  "sha256": "c6b957013d92f2c3b68a97ec6530a295b336365fd0ba1f6a419bf3024d38e86b",
  "shows": "The spider: the giant spider",
  "units": [
    "spider"
  ]
}
```

## Its settled points

`kit/02-SUBJECT.md`, Settled differences and rejected directions: no row of the table of settled points names the unit.

## Settled differences and rejected directions

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 544:

> - The spider fight at the near end of the hall of roots.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 584:

> - A different creature in place of the spider, or none. The kit's answer: one giant spider in the hall of roots.

## Its area in `world/layout.json`

Copied from `world/layout.json` by the script so that the sheet can be read; the layout stays the source and wins (`kit/02-SUBJECT.md`, The route). The unit's area is 6 (`config/showcase.json`, `units.spider.area`), which is the area of the unit `roots` too. It is copied whole, as the sheet of a unit of one area holds it: the area, its lists and the sun. The things that carry the unit's name are `Giant spider` in `solids` and `The spider` in `obstacles`; the rest of the area is its place's.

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
  "note": "Straight hall on the axis, 15 long, 5 wide (CHOSEN from 4 to 5.5), 6.5 to the crown. Floor y 0. Escape: blocks fall from the roof, water bursts in through both side walls about 2.5 to 3 m up, floor awash; per ruling the round door is not here.",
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

Read each from its file; nothing of them is copied here. Each heading holds a line that names the unit.

- `AGENTS.md`, What you are making (lines 9, 14, 34).
- `kit/00-README.md`, Reading order (line 15); Vocabulary (line 71).
- `kit/01-BRIEF.md`, What it is (line 12); The nine moments (line 101); Timing (line 126).
- `kit/03-METHOD.md`, Planning tests, Dec 1, 2026 (line 47); The parts register and fallback chain (line 86); The places (line 118); The creatures (lines 214, 217, 231, 232, 238).
- `kit/04-LOOK.md`, 2. What sells the subject (line 36); 3. The light (line 48); 4. The lens and camera (line 63).
- `kit/05-ARCHITECTURE.md`, Folders (line 50); The config (line 61); The state (line 118).
- `kit/06-ASSETS.md`, The scene pictures and the thing pictures (lines 36, 53).
- `kit/07-QUALITY-BAR.md`, The standard (line 19); Machine checks (line 51); Measures (line 73); Judged views (lines 133, 134, 158); Until the sets exist (line 195); R3 · Surface and detail (line 250); R9 · Alive (the creatures and the performer) (lines 291, 294, 300).
- `kit/08-BUILD-ORDER.md`, Phase 2 · Engine and blockout (line 99); Phase 3 · The look sample (quality team) (line 133); Phase 4 · The remaining units (lines 160, 172).
- `kit/09-QA-GAUNTLET.md`, The product (lines 36, 37); The picture (lines 57, 68).
- `kit/12-SOUND.md`, 5. Spending (lines 96, 104); 8. In the world (lines 195, 200).
- `kit/addenda/006-a-status-and-its-turn-cue-list.md`, Part C · The cue list of Swamp Temple Expedition, and three readings (line 47).
- `kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words (lines 68, 72, 73, 76, 77, 78, 79); Why it exists (line 111); What it changes (lines 133, 136); How the Builder logs this (line 144).
- `kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed) (lines 96, 98, 99); Why it exists (line 138).
- `kit/addenda/014-the-layouts-ninth-pass.md`, Part B · The roots on the hall's walls and floor (lines 37, 40); What it changes (line 79).
- `kit/addenda/015-one-skin-the-rig-in-code-no-action-played.md`, Part A · Two lines of the kit that differ (lines 16, 18, 25, 41, 42, 47); How the Builder logs this (line 64).
- `kit/addenda/019-playable-from-landing-to-escape-quality-last.md`, Part B · The lead's five points (line 23).
- `kit/addenda/020-what-this-project-is.md`, Part B · The note, word for word as the lead's mail of about 4:44 PM MST gives it (line 19).
