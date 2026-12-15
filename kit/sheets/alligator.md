# The sheet of the unit `alligator`

This sheet gathers what the kit says of this one unit, each line with its file and heading. It adds nothing: where the sheet and a kit file differ, the kit file is the plan (`kit/05-ARCHITECTURE.md`, Folders; `AGENTS.md`, Memory). It is made again after any addendum that names the unit, and read at the start of every task on the unit and after a compaction (`kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units). It is written by a script that copies each line from its file by its number; a quoted line is the kit's own, word for word. A line is copied where it names the unit by its name.

## The unit in the config

`config/showcase.json`, `units.alligator` (without `build`, the build's own numbers):

```json
{
  "name": "The alligator",
  "area": "1, 2, 2a, 9",
  "lookSample": false,
  "what": "the big alligator: its wake at the landing, its pass just below the broken end of the boardwalk, its eyes in the crossing, and the two alligators of the escape scattering from the wave. Never fought",
  "keys": [
    "S02",
    "T-F"
  ],
  "pending": []
}
```

`config/showcase.json`, `creatures.alligator` (without `build`, the build's own numbers):

```json
{
  "name": "the big alligator",
  "unit": "alligator",
  "area": "1, 2, 2a, 9",
  "pictures": [
    "S02",
    "T-F"
  ],
  "howMany": "one on the way in (areas 1, 2 and 2a); two in the escape: the big one and one more",
  "size": "ESTIMATED 3.5 to 4 m long, a loose figure (World Inventory); world/layout.json wins",
  "does": [
    "its wake crosses the water at the landing",
    "is first seen far off, then glides past just below the broken end of the boardwalk, its eyes shining back in the lantern, and slides under",
    "its eyes shine once more in the crossing, off to one side",
    "in the escape two alligators, the big one and one more (the two pairs of eyes of S14), scatter from the wave in the water of the crossing as the boat passes (cue C05); the 3 or 4 dark shapes in the wave are logs and wreckage, not animals"
  ],
  "foughtWith": "nothing: it is never fought",
  "hitsToFall": "none",
  "ifItGetsTheWalker": "it never does",
  "never": [
    "is fought",
    "lunges at, touches or harms the walker (the outline's own answer to its open choice stands until Brandon says otherwise)",
    "makes a sound a real animal's body does not make: no roar, no scream"
  ]
}
```

## The world and subject

`kit/02-SUBJECT.md`, The world and subject, line 13:

> A drowned swamp at last light, and a stone temple the jungle has swallowed. The walker comes in by flat boat to a rotten dock, pulls a machete out of a mooring post and lifts a lantern off its hook. A boardwalk winds between giant trunks and breaks off over black water, where a big alligator glides past. The walker wades across, finds a carved stone disc in the shallows, climbs a stone causeway lined with carved heads, cuts the vines that close it, and opens the round stone door of the temple with the disc.

`kit/02-SUBJECT.md`, The world and subject, line 36:

> - Dec 1, 2026, 3:23 PM MT, on the alligator and the water: "I think it'd be cool if you saw like a big alligator swimming by you also would think it would be cool on the part where you're like in the water if the character does wanna put their head under the water there is stuff down there it's not just plain maybe a little fish is swimming around or something."

`kit/02-SUBJECT.md`, The world and subject, line 41:

> - Consistency: one place, one evening, one way in and the same way out. A room is the same room on the way out as on the way in, with what the walker did to it still done: cut vines stay cut, a dropped log stays down, the round door stays open until the flood rolls it shut. There is one big alligator on the way in, one giant spider and one idol. The tools are the same things from the first minute to the last, and they look the same in every area. Time only goes forward: last light at the landing, the last sunlight in the heart, dusk and the first stars at the end.

## The route

`kit/02-SUBJECT.md`, The route, line 60:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 1 | The landing | 01 | ESTIMATED 16 m long (boat bow to where fog hides the boardwalk), 2.5 m wide (landing platform); boardwalk beyond ESTIMATED 1.2 m wide. Open to the sky; trunks ESTIMATED over 15 m. Settled (SP4), from `world/layout.json`: the dock platform is 4.0 m by 2.5 m. The ESTIMATED 1.2 m is the first run of the boardwalk, 6.4 m long, from the platform to the first bend. | Open swamp water with an L-shaped rotten dock: a landing platform and a narrower boardwalk leading off between giant buttressed trunks. Flat boat at the near corner, mooring posts, hanging moss, duckweed, pale roots and a sunken plank under the surface, low fog. | Boat drifts in, nudges the dock, rocks as the walker steps off. Alligator wake (outline: crosses behind you; inventory: picture has it ahead and to the left, ESTIMATED 15 m from the bow). Slow ripples. Frogs jump, fireflies start up (not pictured). | Step off. Pull the machete out of a mooring post. Lift the lantern off its hook. |

`kit/02-SUBJECT.md`, The route, line 61:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 2 | The boardwalk | 01, 02 | Width ESTIMATED 1.4 m. Length UNKNOWN (not settled): only the first ESTIMATED 12 m and the last ESTIMATED 3 m are pictured. Open to the sky. Settled (SP4), from `world/layout.json`: the boardwalk is 21 m long in all: 1.2 m wide for the first 6.4 m, and 1.4 m wide from the first bend to the break. The ESTIMATED 1.4 m is that second run. | A plank walk over black water, winding between giant trunks, ending at a break with open water beyond. Mossy grey planks, bracket fungi, a fallen branch across the deck, thick hanging vines, hanging moss. The vine curtain is not pictured. | Cut vines fall and float. Alligator (outline: glides past just below the broken end; inventory: picture has eye bumps and a faint wake ESTIMATED 12 m out). Planks (outline: a few hanging and floating; inventory: one standing on end, none floating). Settled (SP6): both, in that order. The alligator is first seen far off, as in the picture, then glides past the broken end just below the walker. It is never fought. | Cut the first hanging vine curtain. Walk to the broken end. A big alligator glides past just below you, its eyes shine back in your lantern, and it slides under. |

`kit/02-SUBJECT.md`, The route, line 62:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 2a | The crossing | 02, 03 | Length 25 m (the outline's own estimate); picture shows only the last ESTIMATED 9 m. Width ESTIMATED 20 m. Depth: outline waist-deep; picture reads ESTIMATED 0.5 to 1.0 m near the camera. Open to the sky. Settled (SP5): waist-deep through its middle, shallower at the steps. Settled (SP4), from `world/layout.json`: 18.3 m of open water. | Open black water between the broken boardwalk and the causeway steps, ringed by giant trunks. Old posts standing in the water, duckweed mats, pale roots and a sunken plank under the surface, a fallen stone head left of the steps. | Ring ripples spread from the walker; duckweed and leaves part and drift. Things brush past under the water. Alligator (outline: eyes shine once more, off to one side; inventory: a still dark shape ESTIMATED 12 m away). Ruled (the manager's call, Dec 2, 2026): what brushes past is told under the Creatures table. What it is stays unnamed on purpose. | Climb down and wade across with the lantern held up. Things brush past under the water. The alligator's eyes shine once more, off to one side. Find the carved stone disc in the shallows by the causeway steps. |

`kit/02-SUBJECT.md`, The route, line 70:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 9 | The escape | 13, 14 | No sizes of its own: its spaces are those of areas 7, 6, 4 and the causeway. ESTIMATED from scene 14: wave front about 12 m from the bow, 1 to 1.5 m high; temple 20 to 35 m away. Settled (SP4), from `world/layout.json`: the way out on foot is 72.6 m, then 36.2 m by boat. | The rooms of the way in, flooding and breaking up; then open water at dusk seen from the boat. Brown torrents, spray and falling blocks inside; outside the temple front sinking, trunks in silhouette, stars, fireflies, a red band of sunset. | Two torrents burst through the hall walls; 3 blocks fall; round door rolls shut; flooded room climbs; temple sinks (outline: only the tree crown left; inventory: picture shows about half above water); one wave rolls out; alligators scatter. Settled (SP12): the picture shows the flood part-way; the film ends with only the tree crown above water. Settled (SP13): the flood lifts the boat off its mooring and carries it to the causeway, where the walker reaches it. Settled (SP16): in the escape the logs hang dead or lie fallen and are not a trap. Inside the water rises; outside the temple goes down while the causeway holds. Ruled (the manager's call, Dec 2, 2026): each room of the escape is one obstacle. The round door is at the gate; it follows the walker and never shuts him in. Two alligators scatter: the big one and one more. | Run back through the flooded room (chest-deep and climbing) and the hall of roots (coming down). Get through the gap of the round door as it rolls shut. Out on the causeway to the waiting boat. Last look back, idol in hand. |

`kit/02-SUBJECT.md`, The route, line 76:

> - Area 1: the alligator's wake crosses behind the boat, as the outline has it, and the walker turns to see it. The picture shows it ahead and to the left.

`kit/02-SUBJECT.md`, The route, line 85:

> - Area 9: each room of the escape is one obstacle, with its own set-back point (How danger works). Inside, in areas 8 to 5, the light is the last daylight through the roof holes, as `S13` shows it, paler than on the way in; from the round door out it is dusk. The round door is at the gate and follows the walker, not a clock. Two alligators scatter from the wave: the big one and one more. The logs are not a trap. A log still hanging has stopped swinging and hangs dead, or lies fallen where the walker cut it down. Inside, the water rises room by room as the walker runs: the flooded room chest-deep, the hall of roots knee-deep and rising, the log run knee-deep and rising. Outside, the swamp's level holds and the temple goes down while the causeway holds (SP16). By the last look back only the crown of the tree is above the water (SP12). The water running in toward the temple carries the boat to the foot of the causeway flight, where it waits (SP13).

## Mechanisms

`kit/02-SUBJECT.md`, Mechanisms, line 105:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Collapse, sinking and the wave | 9 | Taking the idol. | The flooded room climbs to chest-deep; the hall comes down; the door closes to a gap; outside the temple sinks until only the crown of the tree shows; a wave rolls out and the alligators scatter from it. Ruled (the manager's call, Dec 2, 2026): each room of the escape is one obstacle. The round door follows the walker and never shuts him in. Two alligators scatter from the wave: the big one and one more. | Falling blocks; torrents through the hall walls; daylight breaking through the roof; round door rolling shut; temple sinking; one wave; alligators | 13, 14 |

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

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 145:

| Thing | Where it is found | Picture | What it is for |
|---|---|---|---|
| Lantern | Area 1: lit, hanging on the iron hook of the same mooring post. Tin hurricane lantern with a belt hook. | Thing B; scene 01 | Other hand. Lights dark places, draws insects, makes the spider flinch and the alligator's eyes shine. Clips to the belt to free a hand. Plan Inputs (manager's reading, to be settled): start message; way forward shut until held. |

## Light by area

`kit/02-SUBJECT.md`, Light by area, line 164:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 2 | Low sun at the upper right: gold-white shafts through the fog across the temple front. | Fog glow, pale gold, greyer at the left, the fill light. The walker's lantern, warm orange (STATED by the outline; not in frame). | The lantern makes the alligator's eyes shine. Left dark: near sides of the two foreground trunks, the water under the deck. |

`kit/02-SUBJECT.md`, Light by area, line 165:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 2a | Low sun from the right, behind the trunks: gold, soft shafts at the right, long post shadows across the duckweed. | Fog glow behind the temple, pale gold-white, the fill light. The walker's lantern, warm orange (STATED by the outline; not in frame). | The lantern is held up and the alligator's eyes shine in it. Left dark: trunk bases at both sides, the far left. |

`kit/02-SUBJECT.md`, Light by area, line 173:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 9 | Inside: daylight through the roof hole, pale gold-white, one shaft thick with spray. Outside: dusk sky, deep blue above, a red and pink band low behind the temple. | Outside: about 25 stars; yellow-green fireflies; 2 pairs of orange alligator eyes; warm orange-pink light on the inside of the boat. Ruled (the manager's call, Dec 2, 2026): the round door is at the gate. The glare at the edge of the closing door is seen from the log run, not in the hall. | Ruled (the manager's call, Dec 2, 2026, 12:27 AM MT): the boat light is the walker's lantern, in the boat with the walker and out of frame. Ruled (the manager's call, Dec 2, 2026): inside, in areas 8 to 5, the light is the last daylight through the roof holes, as `S13` shows it, paler than on the way in; its group is `openings`. From the round door out it is dusk. |

## Air and surface effects by area

`kit/02-SUBJECT.md`, Air and surface effects by area, line 204:

| Area id | Effects |
|---|---|
| 9 | Inside: spray, foam and brown water; dust and falling grit. Outside: white water and foam bursting up at the temple's base; blue-grey mist over the water; about 20 to 25 fireflies, about 25 stars; ripples and V wakes from the alligators and round the boat. |

## Materials

`kit/02-SUBJECT.md`, Materials, line 218:

> - Creature and body (4): Spider web; Spider hair and fangs; Bone; Alligator hide

## What the walker can do

`kit/02-SUBJECT.md`, What the walker can do, line 231:

| What the walker does | With | What answers |
| --- | --- | --- |
| Lights dark places | The lantern, held up or on the belt | Insects are drawn to it, the spider flinches from it, the alligator's eyes shine back in it |

`kit/02-SUBJECT.md`, What the walker can do, line 242:

> The alligator cannot be touched or fought (SP6). The snapping board of the first outline is dropped (SP11).

## How danger works

`kit/02-SUBJECT.md`, How danger works, line 294:

> The alligator is never a danger: it never gets the walker (SP6). The crossing's only set-back is that fall. `world/layout.json` calls the obstacle "The crossing (the alligator; falling in off the path)"; that is a name, not a rule (the manager's call, Dec 1, 2026).

## The units

`kit/02-SUBJECT.md`, The units, line 397:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `alligator` | The alligator | 1, 2, 2a, 9 | Phase 4 | The alligator wherever it is seen: far off, passing the broken end, its eye-shine in the crossing, scattering from the wave | `S02`, `T-F` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 401:

> - The look-sample unit is `boardwalk`. Why: it is his own pick, and it holds most of what the outside shares: black water, fog, rays through the canopy, rotten wood, moss, giant trunks, the stone heads far off, the alligator. `LOOK` is not the target for its alligator, its vine stems or its carved heads; `S02`, `T-F`, `T-G` and `T-H` show them as built (SP14).

## Views no picture shows

`kit/02-SUBJECT.md`, Views no picture shows, line 415:

| Area id | Views missing |
|---|---|
| 2, 2a | 4: the alligator just below the walker with its eyes shining in the lantern, and its eye-shine off to one side in the crossing; 5: the climb down from the broken end into the water |

## Points the pictures do not settle

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 460:

> 18. Whether the dark shapes in the wave in scene 14 are alligators or logs.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 481:

> - Point 18: closed. The 3 or 4 dark shapes in the wave are logs and wreckage, not animals. Two alligators scatter there: the big one and one more, the two pairs of eyes of `S14` (the manager's call, Dec 2, 2026).

## Pieces

`kit/02-SUBJECT.md`, Pieces, line 494:

> Reused: 45 (Giant trunks with buttressed bases, Hanging moss strands, Dock and mooring posts - and old posts in the water, Deck planks, Duckweed patches, Pale roots under the surface, Sunken planks, Thick hanging vines, Leafy vines on the door, Bracket fungi, Pale mushrooms, Carved heads on plinths - root-wrapped type and disc-and-fringe type, Fallen heads, Plinths carved with ripple rings, Kerb stones, Paving slabs, Wall blocks, Wall piers, Ripple-ring reliefs on walls, Top blocks of the temple, Sill slabs under the door, Wall heads in the flooded room, Pull rings, Thin hanging roots, Roots on floors and over stone, Holes that let daylight in, Spiked logs, Log ropes, Cobweb clusters, Ferns, Orchid blooms, Fallen pieces carved with ripple rings, Stepping slabs in front of the altar, Fallen leaves, Broken wood on the floor, Food cans, Gold coins and rings, Water weed tufts, Small fish, Snails, Fireflies, Stars, Alligators, Falling blocks, Torrents through the hall walls)

## Framing checks

`kit/02-SUBJECT.md`, Framing checks, line 502:

> - Every unit's test view (`<unit>.test` in `views`) is the camera of its first scene picture as `world/layout.json` gives it: the same place, direction and field of view. For `escape` that is `S13`; `S14` is judged by its compare still. Two test views are not a picture's camera: `alligator.test` and `hands.test`, both told below. The `world` command fails if a view and the layout disagree.

`kit/02-SUBJECT.md`, Framing checks, line 503:

> - The look-sample unit's second view, `boardwalk.look`, is the camera of `LOOK` as `world/layout.json` gives it. Its still sits beside `LOOK`. It is taken at the same tick as `boardwalk.test`. One tick fixes the state of the world for both stills (the manager's call, Dec 2, 2026). Here: the vine curtain (z 44.5) is cut and its pieces lie on the planks. The tick lies within the walker's 8 s stop at the broken end (z 40.6; the deck ends at z 40): the alligator, on its line, has passed the deck's end and glides off to the right of the deck. The builder picks the tick, through both cameras, at which most of the alligator shows from the camera of `LOOK`. From neither camera is the alligator's line whole. Why near: his words of Dec 1, 2026, 3:23 PM MT, and his look pick both have it near (SP6). The builder checks this in the scene and logs what it finds. The walker's hands and tools are not drawn in the two stills. The carried light is placed for each still at that still's own camera: where it rides on a walker standing at the camera's place in plan. The builder records the tick and the place of the light in `kit/PROGRESS.md` under "Decisions made by the Builder". A still's take need not be the film's take.

`kit/02-SUBJECT.md`, Framing checks, line 504:

> - `alligator.test` is not the camera of `S02`. From that camera the alligator's line is hidden under the planks where it crosses the axis, half a metre past the end of the deck, and shows only to the left and to the right of the deck, never whole. It is a view at the walker's eye height (`walk.eyeHeightM`) from the walker's stop at the broken end of the boardwalk, which is the path point [0, -0.7, 40.6] of `world/layout.json`, looking down at the water just past the end of the deck. It is taken at the tick the alligator glides past below with its eyes shining in the lantern. No picture is taken at this camera, so its still has no picture at its camera (`beside` is "none"). `S02` and `T-F` are its look targets (`lookTargets`), for the animal (form, hide, eyes, how much of it shows above the water), not for where it swims. At a review stop its still is shown beside its look targets. `boardwalk.test` stays the camera of `S02`. The builder places the view and records the place and the tick in `kit/PROGRESS.md` under "Decisions made by the Builder" (the manager's call, Dec 2, 2026).

## Its views

`config/showcase.json`, `views`, the views of the unit:

`views["alligator.test"]`:

```json
{
  "unit": "alligator",
  "camera": "at walk.eyeHeightM, from the walker's stop at the broken end of the boardwalk (world/layout.json: the path point [0, -0.7, 40.6]), looking down at the water just past the end of the deck, at the tick the alligator glides past below with its eyes shining in the lantern",
  "fovDegrees": "formats.captureFovDegrees",
  "tier": "film",
  "format": "formats.sceneStill",
  "beside": "none",
  "state": {
    "preset": "setback.boardwalk.end",
    "tick": 479,
    "note": "The state of boardwalk.test and boardwalk.look, and their tick: the walker stands at his stop at the boardwalk's broken end (world/layout.json: the path point [0, -0.7, 40.6]), the last tick of his 8 s stop there, and the alligator glides on its line below the end of the deck. One state for the three views, so that the animal is judged in the frame the look sample is judged in. Proposed by engine_builder on the lead's note n2160, point 1b (Dec 4, 2026, 12:30 AM MT): it stands unless the lead's next note overrules it."
  },
  "place": {
    "lookAt": [
      1.3,
      -1.35,
      37.06
    ],
    "note": "No `p`: the walker of the state stands at the stop already. `lookAt` is the middle of the alligator at the view's own tick, to the centimetre, as the world's own run gives it in the view's state: under the water of the boardwalk (the boardwalk's water_level_y of world/layout.json), ahead of the walker's stop and to the right of his line, so that the animal stands in the frame as the view's `camera` asks. Before, it was a point on the water on the walker's line, 1.6 m past his stop, and at the view's tick the animal's nose stood over the frame's upper edge. Moved by engine_builder on the lead's word as the deputy's note n3064 passed it on (Dec 7, 2026, 9:01 AM MT); these words set to the moved point on the lead's word of 10:22 AM MT, as the deputy passed it on at 10:26 AM MT. First proposed by engine_builder on the lead's note n2160, point 1b (Dec 4, 2026, 12:30 AM MT)."
  },
  "lookTargets": [
    "S02",
    "T-F"
  ],
  "note": "Not the camera of S02: from that camera the alligator's line is hidden under the planks where it passes the deck, and shows only to the left and to the right of the deck, never whole. No picture is taken at this camera, so its still has no picture at its camera (beside is \"none\"); at a review stop it is shown beside its look targets. S02 and T-F are the look targets for the animal (form, hide, eyes, how much of it shows above the water), not for where it swims. The builder places the view and records the place and the tick in kit/PROGRESS.md under Decisions made by the Builder. The manager's call (Dec 2, 2026)."
}
```

## Its keys

`config/showcase.json`, `units.alligator.keys`: `S02`, `T-F`. `units.alligator.pending`: []. `keysPending`: {}.

`keys.S02`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - SR2 02 Break - 2720x1530.png",
  "now": "references/drafts/scene-round-2/Swamp Temple Expedition - SR2 02 Break - 2720x1530.png",
  "sha256": "aa1aa17e559c585ab64b10060fd165e6026714ba617013be7f2b19020e583925",
  "shows": "The broken boardwalk: the broken end of the boardwalk, open black water beyond, the causeway and the temple far off, the alligator far out in the water",
  "units": [
    "boardwalk",
    "alligator"
  ],
  "note": "The target for the broken end, the water, the light and the mood. Not a target for how large the temple stands beyond the break: the picture draws the temple front, the flight and the stone heads about 2.8 times larger than they stand from the broken end, and the causeway longer than the World Layout has it (World Layout, fourth pass, Dec 2)."
}
```

`keys.T-F`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - DS G2 - 2720x1530.png",
  "now": "references/drafts/design-studies/Swamp Temple Expedition - DS G2 - 2720x1530.png",
  "sha256": "93272bd01fd2cb83f30587451a0cf4acac9afd243436e488144836b14eb30614",
  "shows": "The alligator: the alligator, whole",
  "units": [
    "alligator"
  ]
}
```

## Its settled points

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 526:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP6 | The alligator is first seen far off, as in the picture, then glides past the broken end just below the walker. It is never fought. | His words of Dec 1, 2026, 3:23 PM MT: "a big alligator swimming by you". The picture shows it far off. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 534:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP14 | The look pick `LOOK` is not the target for its alligator, its vine stems or its carved heads. `S02` and `T-F`, `T-G`, `T-H` show them as built. | The manager's ruling of Dec 1, 2026. |

## Settled differences and rejected directions

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 569:

> - An alligator that rides high on the water like a model, shows a dry head or back, or has glowing eyes (Look Round 1; fixed again in Scene Round 2). Only the eye bumps, the nostrils and a broken row of scute tips show above the water, with dull eye-shine.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 575:

> - At the end: a red sky all over, and whole alligator bodies on the water (Scene Round 1 picture 14, remade). The sky is deep blue with one red band low behind the trees.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 583:

> - The alligator lunging once so that the walker has to pull back. The kit's answer, and SP6: it is seen and never fought.

## Its area in `world/layout.json`

Copied from `world/layout.json` by the script so that the sheet can be read; the layout stays the source and wins (`kit/02-SUBJECT.md`, The route). The unit's areas are 1, 2, 2a, 9 (`config/showcase.json`, `units.alligator.area`). Of each area: its id, its name, its bounds, its water, and each of its solids that carries the unit's name, whole. The rest of each area is its place's and stands in the layout.

Area 1:

```json
{
  "id": "1",
  "name": "The landing",
  "bounds": {
    "min": [
      -18,
      -2.2,
      44
    ],
    "max": [
      24,
      16,
      90
    ]
  },
  "water_level_y": -1.2,
  "bed_y": -2.2,
  "water_note": "Level on the way in.",
  "solids": [
    {
      "name": "Alligator (wake)",
      "kind": "prop",
      "shape": "box",
      "centre": [
        -4.0,
        -1.35,
        55.0
      ],
      "size": [
        0.9,
        0.4,
        3.8
      ],
      "turn_y_deg": 40,
      "moves": true,
      "basis": "ESTIMATED",
      "note": "Arrival wake (field \"line_before\", seventh pass): crosses the water behind the boat as it glides in (14.6 m, clear of every solid), then goes under and is seen again at its rest 12.2 m from the bow, ahead and left (picture 01). 3.8 long is CHOSEN from the inventory 3.5 to 4. Line through the water (field \"line\"), re-laid in the sixth pass clear of every trunk and post: away from the landing, round the left of the boardwalk, across the axis 2.0 m past the broken end, then down the right of the crossing, where it lies 3.8 m to the right of the walker's wading path. About 34 m in all.",
      "line": [
        [
          -4.0,
          -1.2,
          55.0
        ],
        [
          -9.0,
          -1.2,
          48.0
        ],
        [
          -7.0,
          -1.2,
          42.8
        ],
        [
          4.0,
          -1.2,
          35.2
        ],
        [
          4.4,
          -1.2,
          28.5
        ]
      ],
      "line_before": [
        [
          8.5,
          -1.2,
          82.3
        ],
        [
          -6.0,
          -1.2,
          84.0
        ]
      ]
    }
  ]
}
```

Area 2:

```json
{
  "id": "2",
  "name": "The boardwalk",
  "bounds": {
    "min": [
      -12,
      -2.2,
      38
    ],
    "max": [
      14,
      16,
      56
    ]
  },
  "water_level_y": -1.2,
  "bed_y": -2.2,
  "water_note": "Level on the way in.",
  "solids": []
}
```

Area 2a:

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
  "water_level_y": -1.2,
  "bed_y": -2.2,
  "water_note": "Level on the way in.",
  "solids": []
}
```

Area 9:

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
  "water_level_y": null,
  "water_note": "See field \"water\": levels change as the walker runs.",
  "solids": [
    {
      "name": "Alligators scattering from the wave",
      "kind": "prop",
      "shape": "box",
      "centre": [
        -4.0,
        -1.35,
        32.4
      ],
      "size": [
        0.9,
        0.4,
        3.8
      ],
      "turn_y_deg": -40.4,
      "moves": true,
      "basis": "ESTIMATED",
      "note": "Picture 14: two pairs of eyes (near left, middle right) and 3 or 4 dark shapes in the wave. RULED (Dec 2): two alligators scatter, the big one and one more (the two pairs of eyes of picture 14). The 3 or 4 dark shapes in the wave are logs and wreckage. Sixth pass: both lines are re-laid through gaps between the trunks, and both end inside the water of the crossing. Field \"line\" is the second animal, near left (this box, which stands at the start of the line): it makes off to the far left, about 8 m. Field \"line_2\" is the big one, on the right: it starts where the way in left it lying (the end of the line of area 1), turned end for end, and makes off to the far right, about 8.5 m. Rest positions and lines CHOSEN.",
      "line": [
        [
          -4.0,
          -1.2,
          32.4
        ],
        [
          -9.2,
          -1.2,
          38.5
        ]
      ],
      "line_2": [
        [
          4.17,
          -1.2,
          32.29
        ],
        [
          4.09,
          -1.2,
          33.59
        ],
        [
          8.67,
          -1.2,
          39.2
        ]
      ]
    }
  ]
}
```

## Where else the kit speaks of the unit

Read each from its file; nothing of them is copied here. Each heading holds a line that names the unit.

- `AGENTS.md`, What you are making (lines 9, 14, 34); Showing the work (lines 176, 177).
- `kit/00-README.md`, Reading order (line 15); Vocabulary (line 71).
- `kit/01-BRIEF.md`, What it is (line 12); The nine moments (lines 96, 98, 104); Timing (line 123).
- `kit/03-METHOD.md`, The parts register and fallback chain (line 85); Light and the carried light (line 178); Water (lines 200, 203); The creatures (lines 214, 229, 230, 234, 237, 238); Where image generation and other tools help (line 374).
- `kit/04-LOOK.md`, 1. The bar (line 16); 2. What sells the subject (lines 29, 36); 3. The light (line 48); 4. The lens and camera (lines 62, 63, 64).
- `kit/05-ARCHITECTURE.md`, Folders (lines 50, 52); The state (line 118).
- `kit/06-ASSETS.md`, The approved images (line 13); The scene pictures and the thing pictures (lines 30, 54); Settled differences (line 76).
- `kit/07-QUALITY-BAR.md`, The standard (line 19); Machine checks (lines 40, 51); Deliverable checks (line 95); Judged views (lines 121, 132, 136, 157, 162); Until the sets exist (lines 195, 216); R1 · Match (line 238); R3 · Surface and detail (line 250); R9 · Alive (the creatures and the performer) (lines 291, 301).
- `kit/08-BUILD-ORDER.md`, Phase 2 · Engine and blockout (line 99); Phase 3 · The look sample (quality team) (lines 115, 122, 133, 136, 138, 144, 146); Phase 4 · The remaining units (lines 161, 163, 177); Phase 6 · The whole piece and the film preview (line 220).
- `kit/09-QA-GAUNTLET.md`, The product (lines 36, 37); The picture (lines 57, 58, 63).
- `kit/10-KICKOFF.md`, What you will see, in order (lines 59, 61); The three review stops (lines 82, 90).
- `kit/FAULTS.md`, `alligator` · The alligator (lines 114, 116, 120, 121, 122, 123, 124, 125, 126, 127, 128); `hands` · In your hands (lines 136, 140, 141, 142).
- `kit/STOPPED-STEPS.md`, Additions (line 29).
- `kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json` (lines 13, 25, 31, 44, 49); Part B · What the build found, ruled in words (line 66); Why it exists (line 111).
- `kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change (lines 13, 59, 69); Part B · Rules in words (no data changed) (lines 89, 93, 107, 109, 113, 127); Why it exists (line 138); What it changes (line 154); How the Builder logs this (lines 160, 164).
- `kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part A · The layout's eighth pass (lines 21, 22, 24); Part B · A view and a rule in words (lines 42, 45).
- `kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules (lines 9, 11, 15, 16, 17, 19, 20, 24, 26, 28, 29, 32, 34, 48, 57, 64, 65, 69, 78, 79, 81, 82, 84); What is whose (line 89); How the Builder logs this (line 98).
- `kit/addenda/015-one-skin-the-rig-in-code-no-action-played.md`, Part A · Two lines of the kit that differ (lines 16, 18, 25, 46).
- `kit/addenda/020-what-this-project-is.md`, Part B · The note, word for word as the lead's mail of about 4:44 PM MST gives it (line 19).
