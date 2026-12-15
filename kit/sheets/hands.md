# The sheet of the unit `hands`

This sheet gathers what the kit says of this one unit, each line with its file and heading. It adds nothing: where the sheet and a kit file differ, the kit file is the plan (`AGENTS.md`, Working rules, Unit sheets; `kit/00-README.md`, How to work, point 5). It is made again after any addendum that names the unit, and read at the start of every task on the unit and after a compaction. It is written by a script that copies each line from its file by its number; a quoted line is the kit's own, word for word. A line is taken where it names the hands, a grip, the machete, the lantern, the sheath, the belt hook, `T-A`, `T-B` or a pick-up message; the sections The pick-up messages and Moving and hands of `kit/02-SUBJECT.md` and The hands and the tools of `kit/03-METHOD.md` are taken whole.

## The unit in the config

`config/showcase.json`, `units.hands` (without `build`, the build's own numbers):

```json
{
  "name": "In your hands",
  "area": "all",
  "lookSample": false,
  "what": "the walker's two hands, the machete, the lantern, the sheath and the belt hook, every grip, the stone disc and the idol in the hand, and the pick-up messages",
  "keys": [
    "T-A",
    "T-B"
  ],
  "pending": []
}
```

## The world and subject

`kit/02-SUBJECT.md`, The world and subject, line 13:

> A drowned swamp at last light, and a stone temple the jungle has swallowed. The walker comes in by flat boat to a rotten dock, pulls a machete out of a mooring post and lifts a lantern off its hook. A boardwalk winds between giant trunks and breaks off over black water, where a big alligator glides past. The walker wades across, finds a carved stone disc in the shallows, climbs a stone causeway lined with carved heads, cuts the vines that close it, and opens the round stone door of the temple with the disc.

`kit/02-SUBJECT.md`, The world and subject, line 17:

> The walker is an explorer on a 1930s expedition (STATED: the Design Studies Brief and the Plan Inputs), alone. The walker has no voice and no face: two hands, and what they hold. Nobody else is in the world.

`kit/02-SUBJECT.md`, The world and subject, line 27:

> The one rule that holds it together: it is a real place, and it answers the walker's hands. Nothing in it is a button, a marker or a score. What the walker has done stays done, and every light comes from a thing: the sun or the walker's own light.

`kit/02-SUBJECT.md`, The world and subject, line 33:

> - Dec 1, 2026, 1:26 PM MT: "walking through the amazon, or maybe a swamp and you have a machete and can cut your pass and do other types of interactions"

`kit/02-SUBJECT.md`, The world and subject, line 34:

> - Dec 1, 2026, 2:58 PM MT: "a swamp/jungle temple where you're walking through a swamp to get to the jungle temple you can cut vines out the way with your machete"

## The route

`kit/02-SUBJECT.md`, The route, line 52:

> - A picture number such as 01 or 12b is the scene picture with an S in front (`S01`, `S12b`). "Thing A" is the thing picture `T-A`, and "scene 10" is `S10`.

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

`kit/02-SUBJECT.md`, The route, line 64:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 4 | The gate | 02, 03, 04, 05, 13 | ESTIMATED 4 m deep (paved forecourt in frame), 11 m wide (temple front at its base), 5.5 m high (to the top blocks); the tree rises above that. Settled (SP4), from `world/layout.json`: the forecourt is 3.4 m deep and 11 m wide, and the door is 2.6 m across. | A paved forecourt before a stepped temple front that a giant tree has grown over, with a round stone door in a square recess. Door ESTIMATED 2.4 to 2.7 m across, socket with four keyways. Leafy vines, hanging roots, ferns, ripple-ring reliefs. | Vines on the door are hacked off and fall. Disc is fitted and turned; how far: not settled. Door rolls aside; direction and resting place: not settled. In the escape it rolls shut, leaving a gap ESTIMATED 0.5 m. A thin trickle always runs. Settled (SP7): the vines close the gate until they are cut. Settled (SP3): the socket's inner seat is made to fit the disc. | Hack the vines off the door. Fit the stone disc and turn it with both hands. The door rolls aside. |

`kit/02-SUBJECT.md`, The route, line 65:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 5 | The log run | 06 | ESTIMATED 15 m long (range 12 to 20, depends on the lens), 2.5 m wide, 3.2 m high (range 3 to 4). Settled (SP4), from `world/layout.json`: 12 m long, 2.5 m wide, 3.2 m high. | A straight stone corridor with a flat slab roof, a hole in the roof about half way along, and spiked logs hanging across it on ropes (3 logs, 6 ropes visible). Wet dark block walls with piers, ripple-ring reliefs, bracket fungi, puddles, broken wood. | Logs swing across one after another (outline). A cut rope drops its log. A hit flashes the picture and sets the walker back to the start of the log run. Dust hangs in the light shafts. Ruled (the manager's call, Dec 2, 2026): each log swings opposite to the one before it, about 3 s there and back on its 2.2 m ropes. The three logs are passed in one go, along a wall and not on the axis; what counts as passable, and what the builder may tune, is told in How danger works. The start of the log run, for a set-back, is the sill just inside the round door, 1.0 m before the near end of the first log. | Time your walk between them, or cut their ropes with the machete and watch them crash down. |

`kit/02-SUBJECT.md`, The route, line 66:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 6 | The hall of roots | 07, 08, 13 | ESTIMATED 15 m long (12 to 15, camera to the webs, depends on the lens), 5 m wide (4 to 5.5), 6.5 m high to the vault crown (6 to 7). What is behind the webs: not settled. Settled (SP4), from `world/layout.json`: 15 m long, 5 m wide, 6.5 m high. | A long straight hall under a stepped stone vault, two holes in the roof, roots hanging like curtains, webs across the far end. Murals (outline: under moss; inventory: painted reliefs showing between roots, little moss). Square piers, pale mushrooms, wet floor. Settled (SP8): hanging roots, not moss, cover the murals. | Cut roots fall and uncover the murals. Cutting the webs makes the spider drop; it rears, strikes, flinches from lantern light, falls after three or four hits. In the escape blocks fall, water bursts through both side walls, the round door rolls shut. Ruled (the manager's call, Dec 2, 2026): the fight is at the near end of the hall, 9.6 m back from the cut webs, as `S08` has it. The round door is at the gate, not in this hall: the glare of the closing door is seen from the log run. | Cut the hanging roots to uncover the murals. Cut into the webs and the giant spider drops. It rears before each strike: step back, then hit it. Lantern light makes it flinch. Three or four good hits and it falls. |

`kit/02-SUBJECT.md`, The route, line 68:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 7a | Side room (optional) | 11 | ESTIMATED 2.5 m long, 2.8 m wide (range 2.5 to 3), 2.2 m high (roof out of frame; height is over 2.0). One opening ESTIMATED 0.8 to 1.0 m between two stone jambs. Settled (SP4), from `world/layout.json`: a passage 3.2 m long and 1.0 m wide, then a cell 2.5 m by 2.8 m, 2.2 m high. | A small square cell with one opening (outline: dry; inventory: a beam of light comes in from above, so the roof has an opening). Skeleton in khaki against the back wall, bedroll, bush hat, rusted lantern, journal on a raised slab, cans, cobwebs. Settled (SP10): the beam of daylight stays, as the picture shows it. | Journal is picked up and read; pages turn. Loose things are picked up: the cans, mug, hat and rusted lantern are the loose things pictured; no tools show. | Read the journal. Its last page warns against taking the idol. |

## Mechanisms

`kit/02-SUBJECT.md`, Mechanisms, line 94:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Machete in the mooring post | 1 | The walker's hand. | Pulled out of the wood; ESTIMATED 0.15 m of blade is buried in the post top. | Machete; mooring post | 01; thing A |

`kit/02-SUBJECT.md`, Mechanisms, line 95:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Lantern hooks | 1, all | The walker's hand. | Lifted off the post hook. Hooks onto the belt with one motion and keeps lighting from there; lifted off again at any time to hold the light up. | Lantern with a wire handle; iron hook on the mooring post; hook on the walker's belt (not pictured) | 01; thing B |

`kit/02-SUBJECT.md`, Mechanisms, line 96:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Machete sheath | all | The walker's hand. | The machete goes in for the moments both hands are wanted, such as turning the stone disc. | Sheath on the hip | thing A |

`kit/02-SUBJECT.md`, Mechanisms, line 97:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Vines that are cut | 2, 3, 4 | Machete swings. | Cut through with machete swings; cut pieces fall and float. Settled (SP7): the vines close the causeway and the gate until they are cut. | Vine curtain across the boardwalk (not pictured); thick vines closing the causeway; leafy vines on the door | 04, 05 |

`kit/02-SUBJECT.md`, Mechanisms, line 98:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Stone disc, socket and round door | 2a, 4, 9 | Fitting and turning the disc opens it; taking the idol closes it. | The disc is found in the shallows, carried, fitted into the socket and turned with both hands; the door rolls aside. In the escape the door rolls shut and the walker gets through the gap. Which way it rolls: not settled. | Stone disc (centre boss, ripple rings, four pits; four STATED as locked); door socket, round hole with four square keyways, ESTIMATED 0.85 m across; round door ESTIMATED 2.4 to 2.7 m across, 0.3 m thick; door frame; slot the door rolls into (not pictured). Settled (SP3): the disc is sized to be carried in two hands, as its thing sheet shows it. The socket's inner seat is made to fit the disc; the pictures' larger estimate is the carved surround. | 05, 13; thing C |

`kit/02-SUBJECT.md`, Mechanisms, line 99:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Spiked logs on ropes | 5 | Always swinging; a machete cut drops a log. A hit flashes the picture and sets the walker back to the start of the log run. Ruled (the manager's call, Dec 2, 2026): the start of the log run, for a set-back, is the sill just inside the round door, 1.0 m before the near end of the first log. | The logs swing across the corridor one after another. A cut rope drops its log to the floor. Settled (SP16): in the escape the logs hang dead or lie fallen and are not a trap. Ruled (the manager's call, Dec 2, 2026): the three logs are passed in one go, along a wall and not on the axis; 0.4 m lies between them, which is not a place to wait. What counts as passable, and what the builder may tune, is told in How danger works. Each log swings opposite to the one before it, about 3 s there and back on its 2.2 m ropes. A cut log drops, stays down and is walked round. | 3 logs with spikes; 6 ropes, 2 a log; rope fixings in the roof (not shown) | 06 |

`kit/02-SUBJECT.md`, Mechanisms, line 100:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Root curtains over the murals | 6 | Machete swings. | Roots are cut and fall; the murals show the order for the rings in area 7. The pictures show paint traces and no readable order: not settled. Settled (SP8): hanging roots, not moss, cover the murals. Once the roots are cut, the murals show the order of the rings clearly enough to read. | Hanging roots; painted murals behind them | 07 |

`kit/02-SUBJECT.md`, Mechanisms, line 101:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Webs and the spider's drop | 6 | A machete cut into the webs. | The webs are cut into and the spider drops out of them. | Web mass across the far end; giant spider | 07, 08 |

`kit/02-SUBJECT.md`, Mechanisms, line 104:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Idol and the flood | 8, 9 | Taking the idol. | Roots are cut and the idol is lifted out. The tree groans, roots tear at the walls, water bursts in from every side and starts to rise. | Idol; the root that grips it; the tree; the chamber walls; water | 12, 12b |

`kit/02-SUBJECT.md`, Mechanisms, line 107:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Loose things | all | The walker's hand. | Picked up; stones are thrown and ripples spread where they land. | Stones to throw in the water (not pictured); the journal; old tools (not pictured) | 11 |

## Creatures

`kit/02-SUBJECT.md`, Creatures, line 119:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Giant spider | 1 | ESTIMATED 3 to 4 m across the legs as it stands reared, 3 to 4 m from the floor to the raised leg tips, body about 1 m across (hall taken as 5 m wide). Settled (SP4), from `world/layout.json`: body 1.2 m across, leg span about 2.6 m. | Area 6, in the webs at the far end of the hall (scene 08; thing E) | Dense brown hair, lit gold at the edges; dark curved fangs; the tarantula type (thing E, the manager's pick). | Drops out of the webs when they are cut. Rears before each strike. Strikes. Flinches from lantern light. Takes three or four good hits, then falls. If it gets the walker: flash and set back to the start of the fight. Ruled (the manager's call, Dec 2, 2026): the walker is set back to the cut webs. The spider is whole again, back up in the webs, and drops again a beat after the walker's return: not under 1 s, set and logged by the builder. Hits landed before do not count. What was cut stays cut. The fight itself is 9.6 m back up the hall, at its near end, the walker 2.5 m from the spider, as `S08` has it. |

`kit/02-SUBJECT.md`, Creatures, line 121:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Small fish | about 35 to 40 in one school | ESTIMATED 0.08 to 0.12 m long (nothing of known size beside them) | Area 7, under the surface (scene 10) | Silver, slim. | The school turns together under the surface. Fish scatter from the walker's hand. |

`kit/02-SUBJECT.md`, Creatures, line 125:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Insects | not settled (not given) | Specks. | Areas 6 and 8, in the light shafts (scenes 07, 12); round the lantern (outline) | Dark specks in the light shafts in the pictures. | Drawn to the lantern when it is held up (outline). Drift in the light shafts. |

## Things the walker holds or picks up

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 144:

| Thing | Where it is found | Picture | What it is for |
|---|---|---|---|
| Machete | Area 1: stuck in the top of the near mooring post, blade down, wooden grip with a cord loop. | Thing A; scene 01 | Main hand. Cuts vines, hanging roots, webs, reeds and the log ropes; the weapon against the spider. Plan Inputs (manager's reading, to be settled): a start message says to pick it up, and the way forward stays shut until it is held. |

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 145:

| Thing | Where it is found | Picture | What it is for |
|---|---|---|---|
| Lantern | Area 1: lit, hanging on the iron hook of the same mooring post. Tin hurricane lantern with a belt hook. | Thing B; scene 01 | Other hand. Lights dark places, draws insects, makes the spider flinch and the alligator's eyes shine. Clips to the belt to free a hand. Plan Inputs (manager's reading, to be settled): start message; way forward shut until held. |

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 146:

| Thing | Where it is found | Picture | What it is for |
|---|---|---|---|
| Machete sheath | On the walker's hip (outline). Not in any scene picture; thing A shows a brass-tipped leather sheath. | Thing A | Holds the machete for the few moments both hands are wanted, such as turning the stone door. |

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 147:

| Thing | Where it is found | Picture | What it is for |
|---|---|---|---|
| Stone disc | Area 2a: in the shallows by the causeway steps (outline). No scene picture shows it. | Thing C | Carried from the crossing to the gate, fitted into the socket of the round door (four lugs into four keyways) and turned with both hands; the door rolls aside. Its size against the socket: not settled. Settled (SP3): the disc is sized to be carried in two hands, as its thing sheet shows it, and the socket's inner seat is made to fit it. Ruled (the manager's call, Dec 2, 2026): the disc is carried in two hands from the crossing to the gate. The machete is needed twice on the way: at the thick vines on the causeway and at the vines on the door. The walker sets the disc down within reach, on the stone, while the machete works, and picks it up again. |

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 151:

| Thing | Where it is found | Picture | What it is for |
|---|---|---|---|
| Old tools | Outline: loose things along the way. Inventory lists them in area 7a. None are pictured; the loose things pictured there are cans, a mug, a hat and a rusted lantern. | none | Picked up. What they are for: not settled. |

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 155:

> The machete and the lantern rows say "to be settled" for the start message and the shut way forward. That is now told in The pick-up messages, below. The tools and the two hands are the unit `hands`.

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 157:

> The walker's own hands and arms: no picture shows them, so no picture settles how they look. The planner's call (Dec 1, 2026): plain bare hands in the look of the pictures' period, with no gloves unless a picture shows them. Brandon judges it at Review stop 1, in the human-motion test clip (`kit/08-BUILD-ORDER.md`, The three review stops). How the hands are made and how they grip: `kit/03-METHOD.md`, The hands and the tools.

## Light by area

`kit/02-SUBJECT.md`, Light by area, line 163:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 1 | Low sun at the upper right, behind the trunks: gold-white, broad shafts through the fog fanning down to the left. | Lantern flame, warm orange, lights only its glass, the post face and a little of the deck. Fog and sky glow, pale grey-gold, cooler at the left, the fill light. | Once lifted the lantern travels with the walker. Left dark: near sides of trunks and posts, the water under and to the right of the dock. |

`kit/02-SUBJECT.md`, Light by area, line 164:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 2 | Low sun at the upper right: gold-white shafts through the fog across the temple front. | Fog glow, pale gold, greyer at the left, the fill light. The walker's lantern, warm orange (STATED by the outline; not in frame). | The lantern makes the alligator's eyes shine. Left dark: near sides of the two foreground trunks, the water under the deck. |

`kit/02-SUBJECT.md`, Light by area, line 165:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 2a | Low sun from the right, behind the trunks: gold, soft shafts at the right, long post shadows across the duckweed. | Fog glow behind the temple, pale gold-white, the fill light. The walker's lantern, warm orange (STATED by the outline; not in frame). | The lantern is held up and the alligator's eyes shine in it. Left dark: trunk bases at both sides, the far left. |

`kit/02-SUBJECT.md`, Light by area, line 168:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 5 | Outline: the lantern is the main light inside. Inventory lists first daylight through the hole in the roof: pale gold-white shafts fanning down and to the right across the middle log. Settled (SP10): both. Daylight through the roof as the picture shows it, and the lantern as the walker's own light everywhere else. | Warm orange glow on the near left wall and root, falling off within ESTIMATED 2 m (reads as the walker's lantern, not in frame). Small orange glow low on the left wall ESTIMATED 6 to 8 m in; its source is not shown. Ruled (the manager's call, Dec 2, 2026, 12:27 AM MT): the warm orange on the near left wall and root is the walker's lantern. The small orange glow is not built: no fire stands in the log run. | Left dark: the near roof, the lower right wall, the floor edges. Ruled (the manager's call, Dec 2, 2026, 12:27 AM MT): there is no small glow for the walker to change. |

`kit/02-SUBJECT.md`, Light by area, line 169:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 6 | Outline: the lantern is the main light inside. Inventory lists first daylight through the near roof hole: pale gold-white, one shaft straight down the middle of the hall. Settled (SP10): both. Daylight through the roof as the picture shows it, and the lantern as the walker's own light everywhere else. | Gold-white shaft through the gap high on the right, bright floor patch ESTIMATED 2 m long. Cool white glow through the webs at the far end. Warm orange on the near left roots and wall (reads as the walker's lantern, not in frame). | Lantern light makes the spider flinch. Left dark: the vault either side of the hole, the right wall below the gap, the far end behind the webs. |

`kit/02-SUBJECT.md`, Light by area, line 170:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 7 | Outline: the lantern is the main light inside (it does not show in the two pictures). Inventory lists first daylight through the roof hole at the upper left: pale gold, one shaft slanting down to the right onto the water. Settled (SP10): both. Daylight through the roof as the picture shows it, and the lantern as the walker's own light everywhere else. | Orange-brown glow in the water where the shaft lands. Pale gold net of rippling light on the roof slabs. Under the surface: pale green light from above, many thin rays slanting down from the upper left. | The rippling roof light moves when the walker disturbs the water. Left dark: the doorway, near left wall, right foreground; under the surface the left wall, the far green murk, under the statues. |

`kit/02-SUBJECT.md`, Light by area, line 171:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 7a | Outline: the lantern is the main light inside. Inventory lists first light from above, out of frame: pale warm white, one soft beam onto the back wall and the skull. Settled (SP10): both. Daylight through the roof as the picture shows it, and the lantern as the walker's own light everywhere else. | Warm orange on the left jamb and left wall; it does not reach the back wall (reads as the walker's lantern, not in frame). | The beam means the roof has an opening the outline does not mention. Left dark: the right jamb, the corners, the floor at the left. |

`kit/02-SUBJECT.md`, Light by area, line 173:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 9 | Inside: daylight through the roof hole, pale gold-white, one shaft thick with spray. Outside: dusk sky, deep blue above, a red and pink band low behind the temple. | Outside: about 25 stars; yellow-green fireflies; 2 pairs of orange alligator eyes; warm orange-pink light on the inside of the boat. Ruled (the manager's call, Dec 2, 2026): the round door is at the gate. The glare at the edge of the closing door is seen from the log run, not in the hall. | Ruled (the manager's call, Dec 2, 2026, 12:27 AM MT): the boat light is the walker's lantern, in the boat with the walker and out of frame. Ruled (the manager's call, Dec 2, 2026): inside, in areas 8 to 5, the light is the last daylight through the roof holes, as `S13` shows it, paler than on the way in; its group is `openings`. From the round door out it is dusk. |

`kit/02-SUBJECT.md`, Light by area, line 177:

> The lantern is lit when the walker finds it. It lights from the hand and from the belt hook alike (the outline).

`kit/02-SUBJECT.md`, Light by area, line 181:

> - `S06`, the log run: the warm orange on the near left wall and root is the walker's lantern.

`kit/02-SUBJECT.md`, Light by area, line 183:

> - `S14`, the boat: the warm orange-pink light on the inside of the boat is the walker's lantern, in the boat with the walker and out of frame. The walker still has it: no tool can be lost.

`kit/02-SUBJECT.md`, Light by area, line 184:

> - So nothing in this world is lit by a light with no thing behind it. The walker's lantern covers both.

`kit/02-SUBJECT.md`, Light by area, line 188:

> A room is never lit by a light that comes from nothing. Every pool of light in the tables has its thing: the sun, a hole in the roof that lets its light in, or the walker's lantern. No fire stands anywhere in this world but the lantern. How the light is made: `kit/03-METHOD.md`, Light and the carried light. The `light` diagnostic view shows it. In this project the `fires` diagnostic view shows which sun shafts are on: `fires` in `world/layout.json` holds the sun shafts, since no fire stands here (`kit/04-LOOK.md`, 9. Diagnostic views).

## Air and surface effects by area

`kit/02-SUBJECT.md`, Air and surface effects by area: no row of the table names the unit or a thing it holds.

## Materials

`kit/02-SUBJECT.md`, Materials, line 214:

> - Metal (4): Green bronze ring; Rusted tin; Lantern: tin and glass; Machete steel

`kit/02-SUBJECT.md`, Materials, line 216:

> - Cloth, rope, leather and paper (4): Hemp rope; Khaki cloth; Sheath leather; Journal paper

## What the walker can do

`kit/02-SUBJECT.md`, What the walker can do, line 224:

> Everything is done with the hands, in the world. Nothing is done from a menu. This is the outline's list "Everything you can do", with the settled points applied. Brandon's words on the outlines (Dec 1, 2026, 3:29 PM MT): "Your plans sound awesome! Everything looks good to me."

`kit/02-SUBJECT.md`, What the walker can do, line 228:

| What the walker does | With | What answers |
| --- | --- | --- |
| Pulls the machete out of the mooring post, lifts the lantern off its hook | A hand | Its pick-up message goes |

`kit/02-SUBJECT.md`, What the walker can do, line 229:

| What the walker does | With | What answers |
| --- | --- | --- |
| Cuts vines, hanging roots, webs, reeds and the log ropes | The machete, swung | Cut pieces fall, and float where there is water. A cut rope drops its log |

`kit/02-SUBJECT.md`, What the walker can do, line 230:

| What the walker does | With | What answers |
| --- | --- | --- |
| Fights the spider | The machete | It rears before each strike. Step back, then hit it. After the hits in `creatures` it falls |

`kit/02-SUBJECT.md`, What the walker can do, line 231:

| What the walker does | With | What answers |
| --- | --- | --- |
| Lights dark places | The lantern, held up or on the belt | Insects are drawn to it, the spider flinches from it, the alligator's eyes shine back in it |

`kit/02-SUBJECT.md`, What the walker can do, line 232:

| What the walker does | With | What answers |
| --- | --- | --- |
| Frees a hand | The belt hook, the sheath | The lantern hooks on with one motion and keeps lighting. The machete goes in the sheath |

`kit/02-SUBJECT.md`, What the walker can do, line 234:

| What the walker does | With | What answers |
| --- | --- | --- |
| Finds, carries, fits and turns the stone disc | Both hands | The round door rolls aside |

`kit/02-SUBJECT.md`, What the walker can do, line 238:

| What the walker does | With | What answers |
| --- | --- | --- |
| Cuts the roots away from the idol and takes it | The machete, then a hand | The flood starts |

`kit/02-SUBJECT.md`, What the walker can do, line 244:

> - Both hands are needed for a few things only. For those, each tool has a place to ride (`hands`): the lantern on the belt hook, where it keeps lighting, and the machete in the sheath on the hip. Turning the stone disc is one such moment. The stone disc is carried in two hands from the crossing to the gate, and the machete is needed twice on the way: at the thick vines on the causeway and at the vines on the door. The walker sets the disc down within reach, on the stone, while the machete works, and picks it up again. The performer does it this way in the film (the manager's call, Dec 2, 2026).

`kit/02-SUBJECT.md`, What the walker can do, line 247:

> - Nothing passes through anything. A hand closes on what it holds. A held tool stops at stone, wood and water as the real one would, and the hand in the world stops with it while the real hand goes on (`kit/03-METHOD.md`, The hands and the tools).

## How danger works

`kit/02-SUBJECT.md`, How danger works, line 314:

> - The tools come back with the walker: after a set-back each tool is in the hand or on the place where it rides. After any set-back in the escape the idol is in the walker's hand, wherever it was (the manager's call, Dec 2, 2026).

## The pick-up messages

`kit/02-SUBJECT.md`, The pick-up messages, line 320:

> Brandon's words (Dec 1, 2026, 6:26 PM MT): "would be cool if we got like messages at the beginning, telling you to pick up your stuff from the camp, for example like your crowbar in your light and then if you drop them on the ground, you have like an onscreen thing that says to pick them up I'll be good for user experience"

`kit/02-SUBJECT.md`, The pick-up messages, line 322:

> His own words for the tools were "crowbar" and "light". The kit uses the outline's names. Everything below is the planner's call (Dec 1, 2026), built on those words, except the look, which is the manager's pick. The numbers and the words of each message are in `messages`.

`kit/02-SUBJECT.md`, The pick-up messages, line 324:

> - At the start, one message floats beside each thing the walker must carry. Here, at the landing: the machete, in the mooring post, and the lantern, on its hook.

`kit/02-SUBJECT.md`, The pick-up messages, line 325:

> - The words (`messages.items`): "Take the machete." "Take the lantern." A message goes when its thing is picked up.

`kit/02-SUBJECT.md`, The pick-up messages, line 326:

> - The way forward stays shut until the walker has them all. Here: the first vine curtain cannot be cut through. A walker who gets there without one sees a message that names it and where it was left: "Your lantern is still on its hook at the dock." If he picked a thing up and let it go on the way, he sees its dropped words there instead, at reading distance, in the direction of the thing (the manager's call, Dec 2, 2026).

`kit/02-SUBJECT.md`, The pick-up messages, line 327:

> - Dropped: after `messages.dropSeconds` on the ground a message floats above the dropped thing, for example "Pick up your machete." It stays until the thing is picked up. If the walker goes more than `messages.dropFarM` away, the same words show once at reading distance, in the direction of the thing, then fade.

`kit/02-SUBJECT.md`, The pick-up messages, line 328:

> - A thing that cannot be reached comes back at its `returnsTo` after `messages.returnSeconds`, with no message, so nobody is stuck (`messages.items`, `messages.neededLater`). It gets no dropped words, and words already showing for it go at once. A thing cannot be reached when it rests where the walker's hand cannot get to it from the floor he is allowed on. The known places (`messages.unreachable`): in the deep pool of the flooded room past its kerb, in the water beside the boardwalk or the causeway away from the path, behind a shut door, under the water of the escape. They are the known ones, not the whole rule (the manager's call, Dec 2, 2026). The crossing is not such a place: it is waist-deep, and a tool dropped there is within reach (the manager's call, Dec 1, 2026).

`kit/02-SUBJECT.md`, The pick-up messages, line 329:

> - In the escape a thing that has gone under the rising water counts as out of reach whatever the depth: nobody is asked to stop and feel for it. A thing left where the walker can no longer go (behind the round door once it has shut, or on the stone once the boat has left) is out of reach by the rule itself (the manager's call, Dec 2, 2026).

`kit/02-SUBJECT.md`, The pick-up messages, line 330:

> - Where each thing comes back: the machete to the sheath on the hip; the lantern to the hook on the belt; the stone disc on the ground in front of the walker, within reach, since it is carried before any water rises; the idol to the walker's hand: the hand that held it, or the other if that one is full. The idol is carried only in the escape, where a walker who stops to pick a thing up is caught (the manager's call, Dec 2, 2026).

`kit/02-SUBJECT.md`, The pick-up messages, line 331:

> - A thing that comes back to a hand (here, the idol): if that hand is full it comes to the other. If both are full, what the first hand holds goes to its own `returnsTo`, or is let fall if it has none, and the thing takes that hand. It stays in the hand, with no grip asked of the walker, until that hand next closes and opens (the manager's call, Dec 2, 2026).

`kit/02-SUBJECT.md`, The pick-up messages, line 332:

> - A thing the walker needs later is treated the same way once it is taken (`messages.neededLater`): "Pick up the stone disc." "Pick up the idol." Neither has a start message. While the walker cuts within reach of a stone disc he has set down, its dropped words wait: the count of `messages.dropSeconds` starts when the cutting ends.

`kit/02-SUBJECT.md`, The pick-up messages, line 333:

> - Things the walker does not need (the journal, stones, old tools) get no message.

`kit/02-SUBJECT.md`, The pick-up messages, line 334:

> - Never fixed to the screen. A message floats in the world near the thing, turned to the walker, sized to read at `messages.readDistanceM`. STATED (Plan Inputs): words fixed to the screen are uncomfortable to read in a headset. To be tested in the build, in Phase 2 (`kit/08-BUILD-ORDER.md`, Phase 2 · Engine and blockout).

`kit/02-SUBJECT.md`, The pick-up messages, line 335:

> - The look is floating words. Plain serif letters in warm white with a soft dark shadow behind them, and nothing else: no panel, box, tag, card, underline, arrow, glow or icon. `messages.look` is "floating words, warm white, soft shadow, no panel". It is the manager's pick from the design study (Dec 1, 2026, about 11:38 PM MT). Brandon was shown it in the Desert study picture at 11:50 PM MT and answered (Dec 1, 2026, 11:51 PM MT): "These look great!" That answer covered what he had just been sent and nothing more, and his eye can still change the look (`messages.lookNote`).

`kit/02-SUBJECT.md`, The pick-up messages, line 336:

> - The letter size is set by a reading test in the build, in Phase 2, at `messages.readDistanceM`, not by a study picture. A line never lies across another thing the walker must take: where two things are close, the line moves to the free side of its own thing.

`kit/02-SUBJECT.md`, The pick-up messages, line 337:

> - If floating letters cannot be read against a bright place, the same letters get a stronger shadow. They never get a card.

`kit/02-SUBJECT.md`, The pick-up messages, line 338:

> - No Swamp picture shows this look. The two other looks in `references/drafts/design-studies/` are there for reference only. If Brandon picks another look, the manager changes `messages.look`: by a config edit before a build starts, by addendum once a build has started.

`kit/02-SUBJECT.md`, The pick-up messages, line 339:

> - A message makes no sound, and nothing in the world makes one for it. Cues U01 and U02 stay in `sound/cues.json` and are not bought while `messages.look` is floating words, so their credits stay unspent (`kit/12-SOUND.md`, 5. Spending).

`kit/02-SUBJECT.md`, The pick-up messages, line 340:

> - How the words are drawn: `kit/03-METHOD.md`, Words in the world. The `messages` diagnostic view shows where each one floats.

`kit/02-SUBJECT.md`, The pick-up messages, line 341:

> - In the film: the first message is shown once, in moment 1. Brandon sees it in the rough cut.

`kit/02-SUBJECT.md`, The pick-up messages, line 342:

> - English only. These messages are the only words in the world that are not carved, painted or written on a thing.

## Moving and hands

`kit/02-SUBJECT.md`, Moving and hands, line 363:

> - Walking: the walker walks at `walk.walkSpeedMps`, and at `walk.wadeSpeedMps` in water. How the walker turns is in the turn rules of `walk`. These are the planner's starting numbers (Dec 1, 2026). Comfort on a real headset is UNKNOWN.

`kit/02-SUBJECT.md`, Moving and hands, line 364:

> - The walker's body: an upright shape, round, seen from above, and `walk.bodyWidthM` across, under the walker's head, from the floor to the head. Walls and solid things stop it. It is what a log, a creature's strike or a falling piece touches when a file says a thing touches, hits or lands on the walker. The water goes by the eyes, not by this shape. It stays narrower than every gap the route asks the walker through. It is the manager's starting number (Dec 2, 2026); the builder may tune it, logged.

`kit/02-SUBJECT.md`, Moving and hands, line 365:

> - At a desktop: the mouse looks, the keys walk, and the mouse and keys work the two hands (`kit/05-ARCHITECTURE.md`, Modes). One key lowers the head, so that the head can go under the water without a headset (the planner's call, Dec 1, 2026).

`kit/02-SUBJECT.md`, Moving and hands, line 366:

> - The hands (`hands`): the machete in the main hand, the lantern in the other. The lantern rides on the belt hook and the machete in the sheath on the hip. The stone disc and the idol have no place to ride: the disc is carried in two hands, the idol in a hand. Which hand holds which is in `hands`.

`kit/02-SUBJECT.md`, Moving and hands, line 367:

> - Reaching: a thing is picked up by closing a hand on it. A tool goes to its place by bringing it there and letting go, and comes back by reaching for it.

`kit/02-SUBJECT.md`, Moving and hands, line 368:

> - The walker is moved only by their own walking and by the set-back (How danger works). Two more things move the walker here: the boat that brings the walker to the dock at the start, and the boat at the end.

`kit/02-SUBJECT.md`, Moving and hands, line 369:

> - The walker's body is not drawn. Only the hands are drawn, and the things that ride on the walker, in their places (the planner's call, Dec 1, 2026). The shape above is never drawn in the world; the `colliders` diagnostic view shows it (`kit/04-LOOK.md`, 9. Diagnostic views).

## The units

`kit/02-SUBJECT.md`, The units, line 380:

> A unit is one part of the project judged together. They are in `units` in the config: one for each area of the route, one for each fought or featured creature, and one for the things in the walker's hands.

`kit/02-SUBJECT.md`, The units, line 386:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `landing` | The landing | 1 | Phase 4 | The boat, the dock and its mooring post with the machete and the lantern, the open water and the trunks round it | `S01` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 398:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `spider` | The spider | 6 | Phase 4 | The spider in the webs, dropping, rearing, striking, flinching from the lantern, fallen | `S08`, `T-E` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 399:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `hands` | In your hands | all | Phase 4 | The walker's two hands, the machete, the lantern, the sheath and the belt hook, every grip, the stone disc and the idol in the hand, and the pick-up messages | `T-A`, `T-B` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 404:

> - The `hands` unit is built in Phase 4, but the hands and one tool are first seen in the human-motion test clip of Phase 3, which Brandon judges at Review stop 1.

## Views no picture shows

`kit/02-SUBJECT.md`, Views no picture shows, line 415:

| Area id | Views missing |
|---|---|
| 2, 2a | 4: the alligator just below the walker with its eyes shining in the lantern, and its eye-shine off to one side in the crossing; 5: the climb down from the broken end into the water |

`kit/02-SUBJECT.md`, Views no picture shows, line 418:

| Area id | Views missing |
|---|---|
| 2a, 3 | 8: the stone disc lying in the shallows by the steps, and the disc in the walker's hands beside something of known size |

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

## Pieces

`kit/02-SUBJECT.md`, Pieces, line 492:

> Used once: 39 (Flat boat, Coiled mooring rope in the boat, Landing platform of the dock, Iron hook on the mooring post, Boardwalk - one run broken off at its end, Vine curtain across the boardwalk, Fallen branch across the boardwalk, Loose plank standing on end at the break, Flight of steps rising out of the water, Stone disc, Stepped temple front, Door frame: two jambs and a lintel, Round stone door with its socket, Giant tree on the temple roof, Web mass across the far end of the hall, Painted murals, Giant spider, Doorway with a carved frame in the flooded room, Carved band on the back wall of the flooded room, Far door of the flooded room, Sunken step in the flooded room, Ring head under the surface - with ring eyes, Skeleton in khaki, Bush hat, Bedroll, Rusted hurricane lantern, Journal, Tin mug, Candle stub, Giant tree of the heart, Altar, Idol, Root that grips the idol, Fluted pier, Root-wrapped pier at the near right of the heart, Puddle in front of the altar, Machete, Machete sheath, Lantern)

## Framing checks

`kit/02-SUBJECT.md`, Framing checks, line 502:

> - Every unit's test view (`<unit>.test` in `views`) is the camera of its first scene picture as `world/layout.json` gives it: the same place, direction and field of view. For `escape` that is `S13`; `S14` is judged by its compare still. Two test views are not a picture's camera: `alligator.test` and `hands.test`, both told below. The `world` command fails if a view and the layout disagree.

`kit/02-SUBJECT.md`, Framing checks, line 503:

> - The look-sample unit's second view, `boardwalk.look`, is the camera of `LOOK` as `world/layout.json` gives it. Its still sits beside `LOOK`. It is taken at the same tick as `boardwalk.test`. One tick fixes the state of the world for both stills (the manager's call, Dec 2, 2026). Here: the vine curtain (z 44.5) is cut and its pieces lie on the planks. The tick lies within the walker's 8 s stop at the broken end (z 40.6; the deck ends at z 40): the alligator, on its line, has passed the deck's end and glides off to the right of the deck. The builder picks the tick, through both cameras, at which most of the alligator shows from the camera of `LOOK`. From neither camera is the alligator's line whole. Why near: his words of Dec 1, 2026, 3:23 PM MT, and his look pick both have it near (SP6). The builder checks this in the scene and logs what it finds. The walker's hands and tools are not drawn in the two stills. The carried light is placed for each still at that still's own camera: where it rides on a walker standing at the camera's place in plan. The builder records the tick and the place of the light in `kit/PROGRESS.md` under "Decisions made by the Builder". A still's take need not be the film's take.

`kit/02-SUBJECT.md`, Framing checks, line 504:

> - `alligator.test` is not the camera of `S02`. From that camera the alligator's line is hidden under the planks where it crosses the axis, half a metre past the end of the deck, and shows only to the left and to the right of the deck, never whole. It is a view at the walker's eye height (`walk.eyeHeightM`) from the walker's stop at the broken end of the boardwalk, which is the path point [0, -0.7, 40.6] of `world/layout.json`, looking down at the water just past the end of the deck. It is taken at the tick the alligator glides past below with its eyes shining in the lantern. No picture is taken at this camera, so its still has no picture at its camera (`beside` is "none"). `S02` and `T-F` are its look targets (`lookTargets`), for the animal (form, hide, eyes, how much of it shows above the water), not for where it swims. At a review stop its still is shown beside its look targets. `boardwalk.test` stays the camera of `S02`. The builder places the view and records the place and the tick in `kit/PROGRESS.md` under "Decisions made by the Builder" (the manager's call, Dec 2, 2026).

`kit/02-SUBJECT.md`, Framing checks, line 506:

> - The `hands` unit has no scene picture. Its test view, `hands.test`, is the walker's own view, at `walk.eyeHeightM`, of both hands with the machete and the lantern held up. It has no picture at its camera (`beside` is "none"); its look targets are `T-A` and `T-B` (`lookTargets`). At a review stop its still is shown beside its look targets. It is taken in the look-sample unit, on the performer's path, in that unit's light: on the boardwalk in the shadow of the trunks, where the lantern's light shows. The builder places it and records the place and the tick in `kit/PROGRESS.md` under "Decisions made by the Builder" (the manager's call, Dec 2, 2026).

`kit/02-SUBJECT.md`, Framing checks, line 508:

> - In a test view the place is in the state its picture shows, after what the walker did there (SP1). The walker's hands, the tools and the messages are not drawn in a still that sits beside a scene picture, since the pictures have none. They are drawn in the clips and in the `hands` unit.

`kit/02-SUBJECT.md`, Framing checks, line 511:

> - A pick-up message is whole inside the view when the walker faces its thing from `messages.readDistanceM`, and never covers the thing it names.

## Its views

`config/showcase.json`, `views`, the views of the unit (`hands.test`):

`views["hands.test"]`:

```json
{
  "unit": "hands",
  "camera": "the walker's own view, at walk.eyeHeightM, of both hands with the machete and the lantern held up, taken in the look-sample unit (boardwalk) on the performer's path, in that unit's light: on the boardwalk in the shadow of the trunks, where the lantern's light shows",
  "fovDegrees": "formats.captureFovDegrees",
  "tier": "film",
  "format": "formats.sceneStill",
  "beside": "none",
  "state": {
    "preset": "boardwalk",
    "tick": 0,
    "note": "The world made anew from the preset, with the config's seed and no inputs, at this tick. The preset `boardwalk` puts the walker where the performer's path enters the boardwalk (world/layout.json, area 2, path point 0), in the look-sample unit, with the machete in the main hand and the lantern in the other: the moment the hands first carry both things in that unit's light. In the performer's whole take the walker enters the boardwalk at tick 2573 (MEASURED from out/work/walk/whole.inputs.take.json, the take of his newer list with batch 20 on main, Dec 4, 2026, 3:32 AM MT; 2503 in the take before it; the lead's note n2300, D). Proposed by engine_builder on the lead's note n2160, point 1b (Dec 4, 2026, 12:30 AM MT): it stands unless the lead's next note overrules it."
  },
  "lookTargets": [
    "T-A",
    "T-B"
  ],
  "note": "No scene picture shows the walker's hands, so its still has no picture at its camera (beside is \"none\"); at a review stop it is shown beside its look targets; lookTargets names the sheets the critics read for the look of the two things held up. It is taken in the look-sample unit because that unit is built first and the hands are among the things Brandon checks at Review stop 1, with no question of their own. The builder places the view and records the place and the tick in kit/PROGRESS.md under Decisions made by the Builder. The manager's call (Dec 2, 2026)."
}
```

## Its keys

`config/showcase.json`, `units.hands.keys`: `T-A`, `T-B`. `units.hands.pending`: []. `keysPending`: {}.

`keys.T-A`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - DS M1 - 2720x1530.png",
  "now": "references/drafts/design-studies/Swamp Temple Expedition - DS M1 - 2720x1530.png",
  "sha256": "279f493b76012f71c174368ecd243f27e788f3074d8e9e9b972f4fe85927be5e",
  "shows": "The machete: the machete and its sheath",
  "units": [
    "hands"
  ]
}
```

`keys.T-B`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - DS L1 - 2720x1530.png",
  "now": "references/drafts/design-studies/Swamp Temple Expedition - DS L1 - 2720x1530.png",
  "sha256": "7f5b69ed46da0359669182e7eb7f8c74cf43e7df6041e35cfe90ddcdebcc71b1",
  "shows": "The lantern: the lantern",
  "units": [
    "hands"
  ]
}
```

`config/showcase.json`, `keysPending`: no picture is pending for the unit (`units.hands.pending` is []).

`config/showcase.json`, `hands.items`, which picture each thing has: `machete` `T-A`, `lantern` `T-B`, `disc` `T-C`, `idol` `T-D`.

## Its settled points

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 461:

> 19. The source of the orange light on the near walls in scenes 06, 07 and 11: it reads as the walker's lantern, which is not in frame.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 479:

> - Point 19: the orange light is the walker's lantern (SP10, and the Final Picture Set's note on picture 07). The small orange glow low on the left wall of `S06` and the warm light inside the boat in `S14` are ruled too; both are told under the Light by area table.

## Settled differences and rejected directions

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 523:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP3 | A carried disc is sized to be carried in two hands, as its thing sheet shows it. The socket's inner seat is made to fit the disc; the pictures' larger estimate is the carved surround. | The thing sheet `T-C`, and the outline: the disc is carried, fitted and turned with both hands. Both projects. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 527:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP7 | The vines close the causeway and the gate until they are cut. | His words of Dec 1, 2026, 2:58 PM MT: "cut vines out the way with your machete". The pictures show them cut or out of frame. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 530:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP10 | Inside light: daylight shafts through the roof holes as the pictures show, and the lantern as the walker's own light everywhere else. | The outline has the lantern as the main light inside; the pictures show daylight shafts. Both are kept. |

## Its area in `world/layout.json`

`config/showcase.json`, `units.hands.area`: `"all"`. The unit has no area of its own. The solids of `world/layout.json` whose names begin with the name of a thing of `hands.items` (or with its last word), and the post whose name holds such a name, with the area of each:

```json
{"area":"1","name":"Near mooring post (machete stuck in its top, iron hook with the lantern)","kind":"pillar","shape":"box","centre":[3.79,-0.95,64.38],"size":[0.2,2.5,0.2],"turn_y_deg":0,"moves":false,"basis":"CHOSEN","note":"0.2 thick (ESTIMATED). Top 1.0 above the deck (CHOSEN, low end of 1.0 to 1.5). Position read from picture 01."}
{"area":"2a","name":"Stone disc in the shallows by the steps","kind":"prop","shape":"cylinder","centre":[1.3,-1.54,23.0],"size":[0.4,0.1,0.4],"turn_y_deg":0,"moves":true,"basis":"CHOSEN","note":"Not pictured in place. Sixth pass: lifted 0.41 m. As a level solid it lies on the eighth step of the flight (0.01 m over its top) and overhangs the two steps below, under 0.27 m of water; dressed, it may lie tilted on the steps. Size RULED (the lead's note n2620 of Dec 4, 2026, points 1 and 2): 0.40 m across and 0.10 m thick, one thing of one size in the shallows, in his two hands and in the socket; before, 0.85 by 0.12 m, the socket hole of picture 05, which stays the carved surround at the door. Its underside lies where it lay (0.01 m over the eighth step's top), so its middle is 0.01 m lower; at 0.40 m it lies on that step whole or overhangs less: not measured again here. Picked up here and carried to the gate, about 23 m.","axis":"y"}
{"area":"8","name":"Idol","kind":"prop","shape":"box","centre":[-0.1,0.25,-46.9],"size":[0.3,0.3,0.3],"turn_y_deg":0,"moves":true,"basis":"STATED","note":"0.3 tall (STATED). Held 1.1 above the paving in the roots at the front of the trunk. Its form is open with Brandon. Travel: lifted out and carried all the way back to the boat."}
```

## Where else the kit speaks of the unit

`kit/00-README.md`, Reading order, line 11:

> 5. `kit/02-SUBJECT.md`: the swamp and the temple, the route area by area, the mechanisms, the alligator and the spider, the machete and the lantern, the light and the air of each area, what the walker can do, how danger works, the pick-up messages, and the page around the world

`kit/00-README.md`, Vocabulary, line 67:

| Word | Meaning |
| --- | --- |
| Unit | A piece that gets its own quality rounds: one for each area of the route, one for each fought or featured creature, and one for the things in the walker's hands. The list is `units` in the config: `landing`, `boardwalk`, `crossing`, `causeway`, `gate`, `logrun`, `roots`, `flooded`, `sideroom`, `heart`, `escape`, `alligator`, `spider`, `hands` |

`kit/00-README.md`, Vocabulary, line 72:

| Word | Meaning |
| --- | --- |
| Pending picture | A scene picture (`S01` to `S14` and `S12b`) or a thing picture (`T-A` to `T-J`) was a pending picture until Dec 2, 2026 and is a key now (`keysPendingWords`). `keysPending` is empty. The word stays for a picture the manager adds later by addendum: it is listed in `keysPending`, it is the target for its unit and it is never called approved. Its entry moves to `keys` only by addendum, with Brandon's own words on it and their time |

`kit/00-README.md`, Vocabulary, line 84:

| Word | Meaning |
| --- | --- |
| The performer | The written performance for the head and both hands that plays the walker for the film. It is a list of inputs played through the real world, not a camera path (`kit/03-METHOD.md`, The performer) |

`kit/00-README.md`, Vocabulary, line 90:

| Word | Meaning |
| --- | --- |
| Pick-up message | Words that float in the world beside a thing the walker must carry or has dropped (`messages`). Plain letters in warm white with a soft dark shadow and nothing else (`messages.look`). Never fixed to the screen. A message makes no sound |

`kit/01-BRIEF.md`, What it is, line 12:

> The walker carries a machete and a lantern. They cut the vines that close the way, wade a waist-deep crossing, open a round stone door with a stone disc, get past swinging spiked logs, fight one giant spider in the hall of roots, put their head under the water to find a ring, take the jade idol, and run back out to the boat as the temple floods and sinks. A big alligator is there from the first minute and is never fought.

`kit/01-BRIEF.md`, What it is, line 19:

> - 1:26 PM: "walking through the amazon, or maybe a swamp and you have a machete and can cut your pass and do other types of interactions"

`kit/01-BRIEF.md`, What it is, line 20:

> - 2:58 PM: "a swamp/jungle temple where you're walking through a swamp to get to the jungle temple you can cut vines out the way with your machete"

`kit/01-BRIEF.md`, The film, line 78:

> - The film is recorded from the performer: a written performance for the head and both hands, played through the real world in `capture` (`kit/03-METHOD.md`, The performer). It moves like a confident person. It makes no fake stumbles or fumbles.

`kit/01-BRIEF.md`, The nine moments, line 97:

| # | Moment (the outline's words) | Units | Pictures |
| --- | --- | --- | --- |
| 2 | The first vine curtain is cut and the swamp opens up. | `boardwalk`, `hands` | `LOOK`, `S02`, `T-A` |

`kit/01-BRIEF.md`, The nine moments, line 108:

> - The first pick-up message is seen once, beside its thing, in moment 1, as floating words (`messages.look`; `kit/02-SUBJECT.md`, The pick-up messages). No other words appear in the body. Brandon sees it in the film at the rough cut. The look itself was seen by him on the floating-words picture, which is a Desert Tomb Expedition design study: Dec 1, 2026, 11:51 PM MT, of the pictures he had just been sent, "These look great!" The look is one look for both projects, and this project has no picture of it. That answer covered what he had just been sent and nothing more, and his eye can still change the look (`messages.lookNote`).

`kit/01-BRIEF.md`, Timing, line 123:

| Part | Starting seconds | The hit: what lands on the music |
| --- | --- | --- |
| 3. The alligator, then the wade | 24 | the alligator's eyes shine in the lantern light |

`kit/01-BRIEF.md`, The camera, line 146:

> - In the film the camera is the performer: the same head, played by the written performance (`kit/03-METHOD.md`, The performer). The viewer sees what the walker would see, with the walker's hands and tools in the frame as they are held.

`kit/01-BRIEF.md`, Not in this project, line 210:

> - A health bar, a score, a game over, a floating menu, or anything else that looks like a game (settled point SP2 in `settled`). The only words in the world are the pick-up messages, and they float in the world, never fixed to the screen.

`kit/01-BRIEF.md`, What the Builder may tune, line 221:

> - Not open to tuning: the route, the areas and what the walker does in each; the nine moments, their words and their order; the rules for the opening; `film.maxSeconds`; the two cuts; the exact prompt text once Brandon has given it; the walker's-eyes rule of The camera; `LOOK`, the other keys of the final picture set and the settled points; what each creature does and never does; how danger works; the words of the pick-up messages; the first cap and the full cap, the credits kept for his notes, the sound model, the test list, and the order of spending; the three review stops; anything Brandon says at a review.

`kit/03-METHOD.md`, 03 · How each part is made, line 7:

> Starting baseline: the Metal Cabin way. Metal Cabin is the studio's last headset test (Nov 30, 2026), on this same stack (`kit/05-ARCHITECTURE.md`, Stack). Take from it what fits: places and props modelled by headless Blender scripts, light path-traced once and kept per lamp, one look file tuned by measuring patches against the pictures, the frame-stepped capture of the emulated headset view, the fixed clock, the way a grip is authored, and the check at every tick. Improve it where it scored 6: its light was bright and even, and its surfaces were too clean. Here the light is dim and pooled, and every surface is dirty, worn and uneven (`kit/04-LOOK.md`, 3. The light). Why Metal Cabin alone (the manager's call, Dec 2, 2026): of the studio's three builds on this stack it is the only one that took a place from reference pictures to a scored result with measured numbers. Dusk Range (Nov 28 to 30, 2026) was a capability test by one agent, with no reference pictures and no score, and VR Poker had built nothing scored when this plan was written (STATED, `planning/research/prior_webxr_builds.md`).

`kit/03-METHOD.md`, Metal Cabin, line 27:

> - Grips: the first four took about three hours, then 15 to 25 minutes each, with up to three attempts. Thumbs were the hard part. Faults were found only by checking every tick, not by sampling.

`kit/03-METHOD.md`, Metal Cabin, line 28:

> - Not built there, and needed for a headset: the drawn hand must snap to the authored grip at the moment of the grab.

`kit/03-METHOD.md`, Metal Cabin, line 29:

> - A thin thing fell through a table when the physics step was long. The step is fixed and short here (`clock`), and thin or fast things are swept along their path (The hands and the tools, below).

`kit/03-METHOD.md`, What has to be true of any technique, line 65:

> - Two-team folder ownership: see `kit/shared/quality-bar.md`, Two teams (rules 46 to 49). The build team owns staging, mechanisms, creature rigs and gaits, the hands, walking, the performer, the film and the sound; the quality team owns the shared look, materials, light, water, fire, dust, fog, the creatures' surfaces and the grade. Cross-boundary changes go through `kit/REQUESTS.md`.

`kit/03-METHOD.md`, The parts register and fallback chain, line 73:

> - A part is more than a model. Every mechanism, every action of a creature, every grip, every pick-up message, every shot of the performer and every sound is a part with a row.

`kit/03-METHOD.md`, The parts register and fallback chain, line 81:

| Part or group | Unit | Method section |
| --- | --- | --- |
| The sun, the sky's soft light, the daylight through the roof holes, the dusk of the escape, the lantern's light | `boardwalk`, then every unit | Light and the carried light |

`kit/03-METHOD.md`, The parts register and fallback chain, line 84:

| Part or group | Unit | Method section |
| --- | --- | --- |
| Vines, root curtains, webs, the spiked logs and their ropes, the door and socket, the rings | `causeway`, `gate`, `logrun`, `roots`, `flooded` | The hands and the tools; Determinism and simulation caching |

`kit/03-METHOD.md`, The parts register and fallback chain, line 89:

| Part or group | Unit | Method section |
| --- | --- | --- |
| The walker's hands, the machete, the lantern, the sheath, every grip | `hands` | The hands and the tools |

`kit/03-METHOD.md`, The parts register and fallback chain, line 92:

| Part or group | Unit | Method section |
| --- | --- | --- |
| The pick-up messages | `hands` | Words in the world |

`kit/03-METHOD.md`, Hero things, line 168:

> If it is switched on: each mesh is cleaned up, cut to a workable triangle count and re-surfaced in this world's materials by script; its tool and terms get a row in `ASSETS.md`; the addendum records the paid call that made it. Never for the walker's hands. The addendum names the service and quotes the licence of its outputs. A service whose licence limits where its outputs may be shown or used is not switched on unless Brandon has decided it in his own words, with the limit put to him in the licence's own words. No part of the build rests on such a service: the script route carries no such limit (the manager's call, Dec 2, 2026; `method.heroMeshesNote`).

`kit/03-METHOD.md`, Light and the carried light, line 174:

> - Planned, the fixed light: path-traced once in Blender and kept as separate groups (`look.lightGroups`; `kit/04-LOOK.md`, 3. The light), which the app adds together. The baked groups are `sun` (the direct low sun outside, on surfaces; its shafts in the air are drawn each frame: Fog and sun shafts, below), `sky` (the open sky's soft light outside), `openings` (the daylight that comes in through a roof hole or doorway `world/layout.json` gives) and `dusk` (the outside light of the escape, from the round door out). Inside, the escape keeps the last daylight through the roof holes, paler than on the way in, in `openings` (the manager's call, Dec 2, 2026). `lantern` is the walker's carried light. There is no fill group: a place is lit only by the sky or by a thing in it. Inside, daylight comes through the roof holes as the pictures show, and the lantern is the walker's own light everywhere else (settled point SP10). The orange glow on the walls in the indoor pictures is the lantern, so it is never baked into a place.

`kit/03-METHOD.md`, Light and the carried light, line 175:

> - Planned, the carried light: the lantern is a real-time light at its flame. It lights surfaces through their normal maps, throws shadows from near things at the film tier, and flickers as a function of the tick and the seed. It hooks on the belt and keeps lighting from there.

`kit/03-METHOD.md`, Light and the carried light, line 176:

> - Moving things (the hands, the tools, the creatures, loose things) are lit by live lights that match each lit group, by the carried light, and by bounce light stored per group.

`kit/03-METHOD.md`, Light and the carried light, line 178:

> - Verification test (the early test, Phase 3): the look-sample unit has no dark inside, so the test has two parts (the planner's call, Dec 1, 2026). On the boardwalk: the lantern held up in the shadow of the trunks, its pool on the planks, the post and the bark, and the alligator's eyes shining in it. And one bay of the log run's wall and floor, built ahead of its unit as a dark test piece and lit by the lantern alone. In both, the pool moves with the hand, the shading follows the normal maps, and no seam shows where live light meets baked light. The `light` diagnostic view shows what is baked and what is live.

`kit/03-METHOD.md`, Light and the carried light, line 179:

> - Named fallback: the carried light as a real-time pool with no shadows, and one extra baked set "lantern near" per zone, faded in as the carried light comes near.

`kit/03-METHOD.md`, Water, line 203:

> - Planned, the walker in the water: rings and a wake spread from the walker's body, the hands, thrown stones, cut pieces that fall, the alligator and the boat. They are stepped on the fixed clock and written into the take. Wading slows the walk (`walk.wadeSpeedMps`). The crossing is waist-deep through its middle (settled point SP5). In the flooded room the walker wades the ledges, and the deep pool is looked into and not walked into: the head can go under at its edge (settled point SP15; the sizes are in `world/layout.json`).

`kit/03-METHOD.md`, The creatures, line 229:

> - The alligator: mostly under the surface. Eye bumps, nostrils and the tips of its back show above it. It moves by a slow wave down the spine and tail, with a V wake and rings from the water (Water, above), and its eyes shine in the lantern. It is first seen far off, then glides past the broken end just below the walker. It was not tested in planning: UNKNOWN.

`kit/03-METHOD.md`, The creatures, line 238:

> - Verification test (the early tests): Phase 2, the grey spider in its hall and the grey alligator in the water on the blockout, through every action in `creatures`, measured at every tick by `method.creatureChecks` (foot slide, legs that cannot reach, joints past their limits, parts through the floor or the body), and the same frame drawn three times byte-identical. Phase 3, with its surface: the alligator in the look-sample unit at `alligator.test` (at `walk.eyeHeightM` from the walker's stop at the broken end, looking down at the water just past the end of the deck, at the tick it glides past below with its eyes shining in the lantern; `S02` and `T-F` are look targets for the animal, not for where it swims), and the spider on a plain floor lit like its hall (the planner's call, Dec 1, 2026: its hall is a later unit, and its hair should be tried early). The builder places that view and records the place and the tick in `kit/PROGRESS.md`. R9 Alive judges it (`kit/07-QUALITY-BAR.md`, The critics).

`kit/03-METHOD.md`, Rooms that break, line 251:

> - What a set-back puts back in the escape (the manager's call, Dec 2, 2026): the room of the walker's set-back point, as it stood when the walker came into it on the way out. Its water is at that level, and what falls or breaks in that room stands again, to fall again as the walker goes. So a fall written into the take is stepped again from the set-back. Rooms behind the walker stay as they are, and what the walker did on the way in stays done. The set-back point is that of the room furthest toward the way out that the walker has come into: a room counts as come into when the walker passes its point going out; the point is set as the walker passes that room's point going out, and it never moves back. At the start of the escape the room is the first one, the heart. The water of a room behind that point does not catch the walker who stands at or beyond it. If the walker goes back past the point, it catches the walker as before. In the escape the obstacle of the general rule is the room of the walker's set-back point, wherever the water catches the walker. After any set-back in the escape the idol is in the walker's hand. The full rule: `kit/02-SUBJECT.md`, How danger works.

`kit/03-METHOD.md`, The hands and the tools, line 268:

> - The look of the hands is not settled by any picture (`kit/02-SUBJECT.md`, Points the pictures do not settle). The planner's call (Dec 1, 2026): plain bare hands in the look of the pictures' period, no gloves unless a picture shows them, until Brandon says otherwise: the hands are among the things he checks at Review stop 1, with no question of their own. They are built by script, never by a picture-to-model service.

`kit/03-METHOD.md`, The hands and the tools, line 269:

> - The tools: the machete (`T-A`), the lantern (`T-B`) and the sheath. Where each rides when it is not held, and in which hand it is used: `hands`.

`kit/03-METHOD.md`, The hands and the tools, line 270:

> - Grabbing: every thing the walker can hold has an authored grip in its own frame. When the walker closes a hand on it, the drawn hand moves into that grip and the thing is held the way a person holds it. The disc is carried in two hands (settled point SP3). Letting go puts the thing down or throws it with the hand's real speed.

`kit/03-METHOD.md`, The hands and the tools, line 271:

> - Using: each tool does what it is for, read from what the tool really did. The machete's edge is swept along its path every tick; a vine, root, web or rope is cut where the edge crosses it fast enough. Each is made by script in short lengths, so it parts at the cut, and the cut pieces fall and float. The lantern lifts off its hook, hooks on the belt in one motion and keeps lighting. The disc is fitted into the socket and turned with both hands. The disc is carried in two hands from the crossing to the gate, and the machete is needed twice on the way: at the thick vines on the causeway and at the vines on the door. The walker sets the disc down within reach, on the stone, while the machete works, and picks it up again (the manager's call, Dec 2, 2026; `hands.items.disc.ridesAt`). The rings are pulled by hand. A thrown stone lands, and rings spread.

`kit/03-METHOD.md`, The hands and the tools, line 272:

> - What Phase 3 builds (the manager's call, Dec 2, 2026): the hands and the tools that the human-motion clip shows (The performer, below) are built in Phase 3, by the build team with their surfaces by the quality team, to the finish that clip needs. `hands` stays a unit of Phase 4 for the rest.

`kit/03-METHOD.md`, The hands and the tools, line 273:

> - A use is forgiving: it is read by where things end up, not by a precise gesture.

`kit/03-METHOD.md`, The hands and the tools, line 274:

> - Thin and fast things (the blade, a thrown stone) never rely on the physics step to stay out of a wall or a floor: they are swept along their path.

`kit/03-METHOD.md`, The hands and the tools, line 275:

> - The same hands and the same code are driven three ways: by a visitor in `live` (mouse and keys at a desktop, or a headset through WebXR), by the performer, and by tests (`kit/05-ARCHITECTURE.md`, Modes).

`kit/03-METHOD.md`, The hands and the tools, line 276:

> - Verification test (the early test, Phase 2, on stand-ins; then each grip again once its thing is built): at every tick and never by sampling, a scripted reach, grab, use and put-down of each thing in `hands`. Nothing passes through the hand, the thing or the world. Every action in `kit/02-SUBJECT.md`, What the walker can do, can be made by the performer, by mouse and keys, and by emulated hands and controllers in the Quest 3 profile.

`kit/03-METHOD.md`, The hands and the tools, line 277:

> - Named fallback: for one thing whose grip will not pass, a plain firm grip with nothing passing through, logged as an open item.

`kit/03-METHOD.md`, The hands and the tools, line 279:

> On the headset later: the grips and the tool code carry over. One thing is built nowhere yet: the drawn hand snapping to the authored grip at the moment a real hand grabs (STATED, Metal Cabin). Tracked hands, controllers and comfort on a real Quest are UNKNOWN.

`kit/03-METHOD.md`, The performer, line 285:

> - Planned: the film is cut from a written performance for the head and both hands (`src/perform/`), played through the real world in `capture`. It is not a camera path. The performer is a list of inputs on the fixed clock, and it goes through the same walking, grabbing and tool code as a visitor. What the film shows is what the world does.

`kit/03-METHOD.md`, The performer, line 287:

> - The planner's call (Dec 1, 2026), from what the creature test and the Metal Cabin grips showed: no two reaches alike, no straight lines, no constant speeds, the two hands never in step, and a pause is never frozen.

`kit/03-METHOD.md`, The performer, line 289:

> - The first pick-up message is shown once, in moment 1. Brandon sees it in the rough cut.

`kit/03-METHOD.md`, The performer, line 290:

> - The stone disc in the film (the manager's call, Dec 2, 2026): the performer sets the disc down within reach while the machete works at the causeway vines and at the door, and picks it up again, as any walker must (The hands and the tools, above).

`kit/03-METHOD.md`, The performer, line 293:

> - Verification test (the early tests): Phase 2, one short clip on stand-ins of walking, looking and picking something up (`performer.motionTest`): a loose stone is picked up from the deck and thrown into the water, which is also the water test's thrown stone (Water, above). Phase 3, the same in the look sample: the human-motion test clip. The hands and the tools that clip shows are built in Phase 3, to the finish the clip needs (The hands and the tools, above). Brandon judges it at Review stop 1, and it is repeated until he says it feels human. The full film is not recorded before that. Only his words release it; the manager may not (`kit/08-BUILD-ORDER.md`, The three review stops). How many rounds it takes is UNKNOWN.

`kit/03-METHOD.md`, The performer, line 294:

> - Checks that need no eyes, at every tick: the head turns before the body, speeds and turn rates change smoothly, the hands and the head keep clear of each other and of the world. R9 Alive judges the rest (`kit/07-QUALITY-BAR.md`, The critics). Nobody in the build can watch a clip at speed as a person does, so "feels human" stays UNKNOWN until Brandon has said so.

`kit/03-METHOD.md`, Words in the world, line 303:

> What follows beyond his words is the planner's call (Dec 1, 2026). The full rules are `kit/02-SUBJECT.md`, The pick-up messages, and `messages`.

`kit/03-METHOD.md`, Words in the world, line 306:

> - When they show: at the start, one beside each thing the walker must carry (the machete in the mooring post, the lantern on its hook), with the words in `messages.items`; at the shut way forward (the first vine curtain cannot be cut through) if the walker comes without one (its `leftBehind` words if it was never picked up, its `dropped` words if it was picked up and let go). A thing in a hand or in the place where it rides is with the walker (`hands.items`, `ridesAt`; the manager's call, Dec 2, 2026). They show also above a dropped thing after `messages.dropSeconds`, or once at reading distance if the walker is further off than `messages.dropFarM`. While the walker cuts within reach of a disc that has been set down, its dropped words wait: the count of `messages.dropSeconds` starts when the cutting ends.

`kit/03-METHOD.md`, Words in the world, line 307:

> - A thing that cannot be reached comes back at its `returnsTo` after `messages.returnSeconds`, with no message, and it gets no dropped words while it is out of reach (`messages.items`, `messages.neededLater`): the machete in its sheath, the lantern on its belt hook, the stone disc on the ground in front of the walker, within reach, and the idol in the walker's hand. The idol comes back to the hand and not to the ground because it is carried only in the escape, where a walker who stops to pick a thing up is caught (the manager's call, Dec 2, 2026). The stone disc is carried before any water rises, so it comes back on the ground. A thing that comes back to a hand takes the hand that held it, or the other if that one is full. If both are full, what the first hand holds goes to its own `returnsTo`, or is let fall if it has none, and the thing takes that hand. The thing stays in the hand, with no grip asked of the walker, until that hand next closes and opens. In the escape a thing that has gone under the rising water counts as out of reach whatever the depth. Words already showing for a thing that cannot be reached go at once. The known places are in `messages.unreachable`, and the rule is in `kit/02-SUBJECT.md`, The pick-up messages.

`kit/03-METHOD.md`, The interface, line 351:

> - Inside the world there is no health bar, no score and no floating menu. The only words that are not part of a surface are the pick-up messages (Words in the world, above).

`kit/03-METHOD.md`, The interface, line 353:

> - Never draw the page's pixels in a film frame. A pick-up message is part of the world; the film shows the first one once, in moment 1, and no other.

`kit/03-METHOD.md`, On the headset later, line 363:

> - What carries over in kind: the stack, the fixed clock, the world data, the mechanisms, the grips and tool code, the creature rigs, the baked light groups, the pick-up messages, the sounds.

`kit/03-METHOD.md`, Where image generation and other tools help, line 377:

> - Picture-to-model and picture-to-world tools. This is the one rule changed on purpose from the VR Poker kit, in this one place. That kit says such tools are for small props only, never the room. This kit says: scenery made from the pictures as splats, and hero things from a paid picture-to-model service, are each allowed only when the manager switches them on by addendum after Brandon's own sign-up and spend (`method.scenery`, `method.heroMeshes`). The rule on a service's terms is in Scenery from the pictures, above, and on its licence in Hero things, above. Never for the walker's hands. A splat file is the one thing that ships without a script that can rebuild it for free; the addendum that switches it on records the paid call that made each file.

`kit/04-LOOK.md`, 1. The bar, line 17:

> - The scene pictures (`S01` to `S14` and `S12b`) and the thing pictures (`T-A` to `T-J`) are keys of the final picture set (`keysPendingWords`). The manager accepted them under his delegation. This file calls them by id. A unit is built toward its pictures and is shown beside them (`kit/06-ASSETS.md`, The approved images).

`kit/04-LOOK.md`, 2. What sells the subject, line 25:

> Most important first. Each line names what gives it away when it is wrong. Lines 1 and 2 are what his words praise. The rest is what `LOOK` and the other keys share, but for line 13, the look of the pick-up messages.

`kit/04-LOOK.md`, 2. What sells the subject, line 29:

> 3. The water. Brown-black and still, with a skin of duckweed and pollen in patches, floating leaves and twigs, and reflections of the trunks, the heads and the temple. Where the lantern reaches, the eye sees a hand's depth into it: roots, sunken planks, drifting silt. It answers everything: rings round the walker, a V behind the alligator, ripples where a cut piece lands. Under the surface it is green murk lit from above, with silt, bubbles, small fish and the rippled surface overhead (`S10`). Gives it away: an empty black mirror; a hard straight line where a trunk or a leg meets the surface; water that does not move when the walker does.

`kit/04-LOOK.md`, 2. What sells the subject, line 34:

> 8. The lantern's pool. Warm orange, close, gone within a few steps. It puts a glint on wet wood and stone and brings out the grain of what is near. Gives it away: a lantern that lights a whole room; light with no falloff; a pool that does not move with the hand.

`kit/04-LOOK.md`, 2. What sells the subject, line 36:

> 10. Animals that are animals. The alligator rides low: eye ridges, nostrils and a broken line of scute tips, with dull eyeshine only where the lantern catches it (`T-F`). The spider has hair, weight and joints that work (`T-E`). Movement is `kit/03-METHOD.md`, The creatures. Gives it away: an alligator set on the surface like a model; anything on a creature that glows; a creature that slides.

`kit/04-LOOK.md`, 2. What sells the subject, line 37:

> 11. Small life and loose things. Fireflies few and in loose clusters, insects in the lantern's light, specks drifting in a shaft, leaves on the floor. Gives it away: fireflies sprinkled evenly; air with nothing in it.

`kit/04-LOOK.md`, 2. What sells the subject, line 38:

> 12. Things that hold at arm's length. The machete's steel and the lantern's tin and glass (`T-A`, `T-B`), the stone disc (`T-C`), the idol (`T-D`). What the walker's own hands and arms look like is not settled by any picture (`kit/02-SUBJECT.md`, Points the pictures do not settle). Gives it away: a tool that is cleaner than the place; a hand that passes through what it holds.

`kit/04-LOOK.md`, 2. What sells the subject, line 39:

> 13. Words that float. A pick-up message is floating words: plain serif letters in warm white with a soft dark shadow behind them, and nothing else. No panel, box, tag, card, underline, arrow, glow or icon (`messages.look`: "floating words, warm white, soft shadow, no panel"). It floats in the world near its thing, turned to the walker, and is never fixed to the screen. The letter size is set by a reading test in the build at `messages.readDistanceM` (`kit/08-BUILD-ORDER.md`, Phase 2 · Engine and blockout). A line never lies across another thing the walker must take. If the letters cannot be read against a bright place, the same letters get a stronger shadow, never a card. This look is the manager's pick from the design study (Dec 1, 2026), shown to Brandon at 11:50 PM MT. Brandon, Dec 1, 2026, 11:51 PM MT, on the pictures he had just been sent: "These look great!" The picture of this look that he was sent is a Desert Tomb Expedition design study. The look is one look for both projects, and this project has no picture of it (`kit/06-ASSETS.md`, The approved images). He has seen this look, and it is still his to change. What a message says and when it shows: `kit/02-SUBJECT.md`, The pick-up messages. Gives it away: a panel or a card behind the words; words that glow; words fixed to the screen; a line that lies across another thing.

`kit/04-LOOK.md`, 3. The light, line 46:

> - The hour follows the route and never goes back (STATED in the Scene Round 1 brief; that it is tied to the route and not to a clock is the planner's call, Dec 1, 2026). Areas 1 to 4: the last low gold sun. Areas 5 to 7a: inside, late daylight through the roof and the lantern. Area 8: the last direct sunlight of the day. Area 9, the escape: inside, the last daylight, paler than on the way in; from the round door out, dusk.

`kit/04-LOOK.md`, 3. The light, line 48:

> - The lantern is the walker's own light. One warm orange flame behind glass, carried in the hand or riding on the belt hook, and it lights from where it is. It lights the walker's side of things within a few steps and no further. It shows a hand's depth into the water, and the alligator's eyes shine dully in it. It makes the spider flinch. It never lights a whole room. In the scene pictures it is the orange light on the near walls and the lower left, with its body out of frame.

`kit/04-LOOK.md`, 3. The light, line 49:

> - Inside, areas 5 to 7a (settled point SP10). Daylight falls through the holes in the roof in pale gold-white shafts, in mist and dust, and lands in bright patches on the floor. The lantern is the light everywhere else. What neither reaches is dark, and the shapes in it can still be made out.

`kit/04-LOOK.md`, 3. The light, line 52:

> - The escape, area 9. Inside, in areas 8 to 5, the light is the last daylight through the roof holes, as `S13` shows it, paler than on the way in, in shafts thick with spray and dust. Its group is `openings`. The glare of the closing round door is a narrowing crescent, and it is seen from the log run: the door is at the gate, not at the end of the hall where `S13` draws it (`kit/06-ASSETS.md`, Settled differences). From the round door out it is dusk: a deep blue sky, a red and pink band low behind the temple, the first stars, fireflies, blue-grey mist, and the walker's lantern, warm orange-pink on the inside of the boat (`S14`). Its group is `dusk` (the manager's ruling, Dec 2, 2026; `world/layout.json`, area 9).

`kit/04-LOOK.md`, 3. The light, line 54:

> - Sources the pictures leave out of frame. Each has its thing, and nothing in this project is lit by a light with nothing behind it. The beam from above in the side room (`S11`) comes through the opening in the roof of the cell that `world/layout.json` gives. The warm orange on the near left wall and root of the log run (`S06`) and the warm orange-pink light on the inside of the boat (`S14`) are the walker's lantern, which is with the walker and out of frame; the `lantern` light group covers both, and the walker still has the lantern in the boat, because no tool can be lost. `S06`: not a target for the small orange glow low on the left wall of the log run, 6 to 8 m in. That glow is not built, and no fire stands in the log run (`kit/06-ASSETS.md`, Settled differences). These are the manager's calls (Dec 2, 2026). The light of each area is listed in `kit/02-SUBJECT.md`, Light by area.

`kit/04-LOOK.md`, 3. The light, line 56:

> - The amounts are measured, never guessed: `quality.measures.patchesPerView` patches of a still against the same patches of `LOOK` or of the unit's picture (`kit/03-METHOD.md`, Light and the carried light), with the numbers in `look.file`. The light groups are `look.lightGroups`: `sun`, `sky`, `openings`, `lantern`, `dusk` (the planner's names, Dec 1, 2026). `sun` is the direct low sun outside. `sky` is the open sky's soft light outside. `openings` is daylight that comes in through a roof hole or doorway `world/layout.json` gives. `lantern` is the walker's carried light. `dusk` is the outside light of the escape. The baked `sun` group holds the sun on surfaces only; its shafts in the air are drawn each frame (`kit/03-METHOD.md`, Fog and sun shafts). The baked `openings` group holds the daylight of each opening on surfaces only; its shaft in the mist is drawn each frame the same way. There is no fill group: a place is lit only by the sky or by a thing in it.

`kit/04-LOOK.md`, 4. The lens and camera, line 62:

> - The two stills of the look sample, `boardwalk.test` and `boardwalk.look`: one tick fixes the state of the world for both. The walker's hands and tools are not drawn in them. The carried light is placed for each still at that still's own camera: where it rides on a walker standing at the camera's place in plan. The builder records the tick and the place of the light in `kit/PROGRESS.md`. A still's take need not be the film's take (the manager's call, Dec 2, 2026; `kit/07-QUALITY-BAR.md`, Judged views). In this project the cameras are those of `S02`, at [0.508, 0.55, 42.6], and of `LOOK`, at [-0.032, 0.55, 46.0], both 1.25 m over the deck (`world/layout.json`); the deck ends at z 40 and the vine curtain hangs at z 44.5. The state: the curtain is cut and its pieces lie on the planks. The tick lies within the walker's 8 s stop at the broken end: the alligator, on its line, has passed the deck's end and glides off to the right of the deck, and the builder picks the tick, through both cameras, at which most of it shows from the camera of `LOOK`. MEASURED by the manager from the layout: the deck's end hides the water over the deck's width nearer than about z 39.0 from the camera of `S02` and z 37.6 from that of `LOOK`, and the line crosses the deck's width at z 39.3 to 39.6; near the deck the line shows from `LOOK` for x from about -3.0 to -2.3 and from about 1.0 to 3.5, and from `S02` for x from about -1.6 to -1.2 and from about 0.8 to 3.4: to the left and to the right of the deck, and hidden between, so it is whole in neither; on its last leg, toward [7, -1.2, 28.5], it is out of `LOOK`'s frame or behind the near right trunk. Why near: Brandon's words of Dec 1, 2026, 3:23 PM MT, on the alligator, and his look pick both have it near (his words: `kit/02-SUBJECT.md`, The world and subject; his look pick: 1. The bar). The builder checks these figures in the scene and logs what it finds.

`kit/04-LOOK.md`, 4. The lens and camera, line 63:

> - A low view is a test view whose camera stands more than 1 m below the walker's eye, because that is where its picture's camera sits. A low view's test still is judged by R1 only. Its unit also has a walker's still, `<unit>.walker` in `views`: the same place in plan, the same heading, the same state and the same tick as `<unit>.test`, raised to `walk.eyeHeightM` over the floor, level, `formats.captureFovDegrees` wide, at the film tier, at `formats.sceneStill`, with no picture beside it. Every critic but R1 judges the walker's still, and R3's crops and the texels measure read it in place of the test still. Every other test view is judged by every critic, the raised ones included. A further picture of a unit is judged by its compare still. At a review stop a unit is shown as its test still beside its picture. A unit whose test view stands at no picture's camera (`beside` is "none" in `views`) is shown as its still beside its look targets (`lookTargets` in `views`), marked "look targets: what this was made from" in the words that go with the pictures, never drawn on a still or on a picture; it is not shown as a camera match and it is not shown alone. A walker's still is for the critics and is not added to a review stop. No unit is passed on a still alone (the manager's call, Dec 2, 2026; `kit/07-QUALITY-BAR.md`, Judged views). In this project there are three low views, `roots.test`, `spider.test` and `escape.test`: one camera, 0.28 m over the floor (`world/layout.json`). Their walker's stills are `roots.walker`, `spider.walker` and `escape.walker`, and the critics read each one's `lookTargets` in `views` for the look of the place and of the thing in it, not for the camera. The units with no picture at their camera are `alligator` and `hands`. The raised views are `crossing.test` and `causeway.test`. For `escape`, `S13` is the test view and `S14` is judged by its compare still.

`kit/04-LOOK.md`, 4. The lens and camera, line 64:

> - `alligator.test` is not the camera of `S02`: from that camera the alligator's line, which crosses half a metre past the end of the deck, is hidden under the planks where it passes the deck, and shows only to the left and to the right of the deck, never whole. It is a view at `walk.eyeHeightM` from the walker's stop at the broken end of the boardwalk (the path point `world/layout.json` gives), looking down at the water just past the end of the deck, at the tick the alligator glides past below with its eyes shining in the lantern. `S02` and `T-F` are the look targets for the animal (form, hide, eyes, how much of it shows above the water), not for where it swims. It has no picture taken at its camera. The builder places the view and records the place and the tick in `kit/PROGRESS.md`, Decisions made by the Builder (the manager's call, Dec 2, 2026).

`kit/04-LOOK.md`, 4. The lens and camera, line 65:

> - A still that sits beside a picture is made as the picture was made: the walker's hands and tools out of frame, the walker's own light in it (the planner's call, Dec 1, 2026). It is made at the size of that picture, read from the picture's file. A judged still with no picture beside it is made at `formats.sceneStill`. Everywhere else the hands and tools are in view as the walker holds them.

`kit/04-LOOK.md`, 5. Exposure, tone and colour, line 74:

> - The colours are the pictures': brown-black water, muted greens, green-gold duckweed, grey-brown bark, pale gold fog, gold-white rays, the lantern's warm orange, wet grey stone with white lichen, red and white mural paint, the idol's mottled green, and the deep blue and red-pink of dusk. The grade is restrained: muted greens and one warm source.

`kit/04-LOOK.md`, 5. Exposure, tone and colour, line 75:

> - Blacks are never crushed and whites never clip except the sun and the sky seen through the canopy or a hole in the roof, the lantern's flame, the glare at the closing round door as seen from the log run, and the sun's glints on water.

`kit/04-LOOK.md`, 6. Glow, line 80:

> - Bloom only on truly bright sources (the sun through the canopy or a roof hole, the lantern's flame, the sun's glints on water, the glare at the closing round door as seen from the log run). The haze around a shaft is fog, mist or dust in the air, not bloom. Never veil the subject or add decorative flares.

`kit/04-LOOK.md`, 9. Diagnostic views, line 103:

| View | Shows |
| --- | --- |
| `fires` | In this project no fire stands but the lantern, and the `fires` key of `world/layout.json` holds the sun shafts. So this view shows which sun shafts are on and how far each one's light reaches |

`kit/04-LOOK.md`, 9. Diagnostic views, line 107:

| View | Shows |
| --- | --- |
| `messages` | Where each pick-up message floats, its size and its reading distance |

`kit/04-LOOK.md`, 10. The ladder, line 126:

> - Reads as dead: the water does not answer, nothing drifts in the air, or the lantern's pool does not move.

`kit/05-ARCHITECTURE.md`, Folders, line 31:

> src/hands/             tools, grips, holders, the pick-up messages              (build team)

`kit/05-ARCHITECTURE.md`, Folders, line 50:

> - A unit of `units` that is an area has its folder in `src/scenes/<unit>/`. A unit that is a creature (`alligator`, `spider`) has its folder in `src/creatures/<id>/`. The unit `hands` is `src/hands/`.

`kit/05-ARCHITECTURE.md`, The config, line 61:

> - Startup fails loudly on a missing key; a reference to a unit, view, key, creature, tool or sound id that does not exist; a unit with no view `<unit>.test`, or a look-sample unit with no view `<unit>.look`; a low view (`roots.test`, `spider.test`, `escape.test`) whose unit has no walker's still `<unit>.walker`; a view whose `beside` is "none" and whose `lookTargets` list is missing or empty, or names an id that is not in `keys` or `keysPending`; a picture of `keys` that is missing, or whose sha256 is not the one recorded there; a `world/layout.json` whose sha256 is not `world.layout.sha256`, or a `world/inventory.json` whose sha256 is not `world.inventory.sha256`; a `clock.tickHz` that `clock.captureFps` does not divide evenly; a `film.fps` or `formats.preview.fps` that is not equal to `clock.captureFps`; a `film.bodySeconds` over `film.maxSeconds`; a `film.moments` that does not hold nine; a `budgets.site.largestFileMb` that is not equal to `repo.hostedFileMaxMb`; a thing in `messages` that `hands` does not name; a `danger.healthBar` or `danger.gameOver` that is not false; a `quality.hours` that is not a number; a `quality.pickedOn` that does not hold Brandon's words with their date (while it still begins "Not picked yet." it does not); or a `hold.liftedWords` that does not hold Brandon's own words lifting the hold on the final plan, with their date (while the slot is open it does not).

`kit/05-ARCHITECTURE.md`, The config, line 95:

| Key | What it holds |
| --- | --- |
| `hands` | The tools, where each rides when it is not held, which hand |

`kit/05-ARCHITECTURE.md`, The config, line 96:

| Key | What it holds |
| --- | --- |
| `messages` | The pick-up messages: his words, the things, the words of each, where they float, their look, the numbers. The things taken later in the walk (`messages.neededLater`). Where each thing comes back when it cannot be reached (`returnsTo`) |

`kit/05-ARCHITECTURE.md`, The state, line 118:

> - The state is: where the walker is, and the pose of the head and both hands; what each hand holds, and where each tool rides when it is not held (the lantern on its belt hook, the machete in its sheath); which vines, roots, webs and ropes are cut; which mechanisms are done (the disc fitted and turned, the door, the rings and their order, the idol taken); where every loose thing lies; each creature's state (the alligator's place on its path; the spider's place, mood and hits taken); the set-back point of the obstacle the walker is in (in the escape, the point of the room named below, wherever the walker is caught); which messages show; and, in the escape, the room furthest toward the way out that the walker has come into (at the start of the escape, the heart), how that room stood when the walker came into it, how far the water has risen in each room, how far the round door has rolled and how far the temple has gone down.

`kit/05-ARCHITECTURE.md`, The state, line 119:

> - The state changes only at a tick, from the seed and the inputs of that tick: the poses of the head and both hands, what each hand grips or lets go, and the move and turn asked for. A headset's tracked hands or controllers, a desktop's mouse and keys, and the performer all become the same inputs. The performer and a live visitor drive the same state through the same code.

`kit/05-ARCHITECTURE.md`, The state, line 121:

> - In the escape a set-back puts the room of the walker's set-back point back as it stood when the walker came into it on the way out: its water at that level, and what falls or breaks there standing again, to fall again as the walker goes. Rooms behind the walker stay as they are, and what the walker did on the way in stays done. The water of a room behind the set-back point does not catch the walker who stands at or beyond that point. The set-back point is that of the room furthest toward the way out that the walker has come into: a room counts as come into when the walker passes its point going out (the line through the point, across the way), it is set as the walker passes that room's point going out, it never moves back, and where the walker stands when caught does not change it. After any set-back in the escape the idol is in the walker's hand (the manager's call, Dec 2, 2026; `kit/02-SUBJECT.md`, How danger works).

`kit/05-ARCHITECTURE.md`, The frame interface, line 170:

> - `fires`: no fire stands in this project but the lantern, and the `fires` lists of `world/layout.json` hold the sun-shaft points. So this view shows which sun shafts are on and how far each one's light reaches. Outside, only area 1 holds a point; the shafts of areas 2, 2a, 3 and 4 come from the gaps of the canopy the builder builds (`kit/03-METHOD.md`, Fog and sun shafts). Inside, areas 5, 7, 7a and 8 hold one each and area 6 holds three. The direction of the sun outside is the layout's top-level key `sun`.

`kit/05-ARCHITECTURE.md`, Tests, line 289:

> - The state: every mechanism goes from not done to done by its inputs and by nothing else; each tool rides where `hands` says when it is let go at its holder; the way forward stays shut until every tool is with the walker, in a hand or in the place where it rides; the messages follow `kit/02-SUBJECT.md`, The pick-up messages, with the numbers in `messages`; a thing that cannot be reached is back at its `returnsTo` after `messages.returnSeconds` and shows no dropped words meanwhile.

`kit/06-ASSETS.md`, The scene pictures and the thing pictures, line 35:

| Id | File | Unit | Shows |
| --- | --- | --- | --- |
| `S07` | `scene-round-1/Swamp Temple Expedition - SR1 07 Hall of Roots - 2720x1530.png` | `roots` | The hall of roots. The orange light on the near wall is the walker's lantern |

`kit/06-ASSETS.md`, The scene pictures and the thing pictures, line 49:

| Id | File | Unit | Shows |
| --- | --- | --- | --- |
| `T-A` | `design-studies/Swamp Temple Expedition - DS M1 - 2720x1530.png` | `hands` | The machete |

`kit/06-ASSETS.md`, The scene pictures and the thing pictures, line 50:

| Id | File | Unit | Shows |
| --- | --- | --- | --- |
| `T-B` | `design-studies/Swamp Temple Expedition - DS L1 - 2720x1530.png` | `hands` | The lantern |

`kit/06-ASSETS.md`, The scene pictures and the thing pictures, line 64:

> The design study of the pick-up messages is in `references/drafts/design-studies/`. This project has no picture of the look the manager picked, floating words (`messages.look`; `kit/04-LOOK.md`, 2. What sells the subject). The two message pictures in that folder, `Swamp Temple Expedition - DS Message 1 Field Tag - 1673x940.png` and `Swamp Temple Expedition - DS Message 3 Journal Strip - 1673x940.png`, are looks that were not picked and are there for reference only. None of the message pictures is a key or a critic target, and the letter size comes from the reading test in the build, not from a picture.

`kit/06-ASSETS.md`, Settled differences, line 94:

> - `S06`: not a target for the small orange glow low on the left wall of the log run, 6 to 8 m in. That glow is not built, and no fire stands in the log run. The warm orange on the near left wall and root is the walker's lantern, and that is built (`kit/04-LOOK.md`, 3. The light).

`kit/06-ASSETS.md`, Generated and working pictures, line 104:

> - The walker's hands are not made from a picture-to-model tool, in any case (`kit/03-METHOD.md`, Where image generation and other tools help).

`kit/06-ASSETS.md`, Music and sounds, line 132:

> - A pick-up message makes no sound. Cues U01 and U02 stay in `sound/cues.json` and are not bought while `messages.look` is floating words.

`kit/07-QUALITY-BAR.md`, The standard, line 18:

> 2. Every lit surface is lit by a thing the viewer can find: the low sun through the canopy and the fog, the sky, a hole in a roof and the lantern. Nothing is bright and even.

`kit/07-QUALITY-BAR.md`, The standard, line 22:

> The approved pictures are the keys in `keys`. `LOOK` is Brandon's own look pick. Each scene and thing picture (`S01` and on, `T-A` and on) is a key of the final picture set (`keysPendingWords`). They are in `references/approved/` with `MANIFEST.sha256`, as `kit/06-ASSETS.md`, The approved images, and each entry's `file` say. The files under `references/drafts/` stay where they are and are never edited (each entry's `now`). `keysPending` is empty. A picture the manager adds to it later by addendum is called a pending picture, never an approved picture, until Brandon's words on it are in the config. An entry moves from `keysPending` to `keys` by the manager's edit to the config, with Brandon's words and the time, before a build has started, and by addendum once one has.

`kit/07-QUALITY-BAR.md`, Machine checks, line 40:

| Check | From | Pass evidence |
| --- | --- | --- |
| Stand-ins | Phase 2 | For a unit: no part in state `stand-in` in `parts/PARTS.json`, no flagged pixel in the `standins` view. For Review stop 1: the stop is never delivered while a stand-in is left in the look-sample unit or shows in anything the stop shows, so the `standins` view holds no flagged pixel from the cameras of the two stills, along the clip and along the human-motion test clip. "Shows" means in a straight line of sight in a frame of the stop, lit or not: the `standins` view decides. Here the two stills look down the axis and have in sight the water beyond the broken end with its trunks, its old posts and the fallen head (unit `crossing`), the causeway with its kerbs, its flight, its heads and the vines that close the way (unit `causeway`) and the temple front with its tiers, its door frame, the tree on its roof and the two trunks beside it (unit `gate`), and a clip that looks back has in sight the water, the trunks, the dock and the first run of the boardwalk at the landing (unit `landing`); those units are built in Phase 4 (MEASURED by the manager on the solids of `world/layout.json`, not in a built scene; the builder checks it in the scene). So the quality team builds in Phase 3 the parts of those units that a frame of the stop has in sight, to the finish the frames of the stop need, and no further. Each stays a part of its own unit in `parts/PARTS.json`. It is `built` when the `standins` view flags none of it in any frame of the stop, its row in `parts/PARTS.json` carries the mark `sample` until its unit has finished it, and it is finished in Phase 4, with its unit. A creature is its own unit and holds the stop only if the stop shows it: the stop shows the alligator. The hands and the tools that the human-motion test clip shows are built in Phase 3, by the build team with their surfaces by the quality team, to the finish that clip needs; `hands` stays a unit of Phase 4 for the rest. A status may show a stand-in, named as a stand-in. A review stop never shows one (the manager's call, Dec 2, 2026; `kit/08-BUILD-ORDER.md`, Phase 3 · The look sample (quality team)) |

`kit/07-QUALITY-BAR.md`, Machine checks, line 53:

| Check | From | What it reads | What fails it |
| --- | --- | --- | --- |
| Places start in the state before the walker acts | Phase 2 on stand-ins, then for each unit as it lands | The state at the tick the walker first enters each area, from the route list of `npm run walk` (settled point SP1) | Any of these is not so at first entry: the machete is in the mooring post and the lantern on its hook, the vine curtain closes the boardwalk, the vines close the causeway and cover the door, the round door is shut, the roots cover the murals, the webs are whole, the idol is held in the roots; a picture's state that cannot be reached by doing what the route asks |

`kit/07-QUALITY-BAR.md`, Machine checks, line 54:

| Check | From | What it reads | What fails it |
| --- | --- | --- | --- |
| No tool can be lost | Phase 2 | `npm run walk` with lists that drop or throw each tool, and each thing of `messages.neededLater`, into every place the walker cannot reach that it can be carried to. The known places are those of `messages.unreachable`: in the deep pool of the flooded room past its kerb, in the water beside the boardwalk or the causeway away from the path, behind a shut door, under the water of the escape. The shut door of the tests is the round door once it has rolled shut. The crossing is waist-deep and a tool dropped there on the way in is within reach, so it is not one of them. In the escape a thing that has gone under the rising water counts as out of reach whatever the depth: nobody is asked to stop and feel for it. A thing cannot be reached when it rests where the walker's hand cannot get to it from the floor he is allowed on; the places named are the known ones, not the whole rule, and a thing left where the walker can no longer go is out of reach by the rule itself (the manager's call, Dec 2, 2026; `kit/02-SUBJECT.md`, The pick-up messages). It reads where the thing is after `messages.returnSeconds`, and that no dropped words show for it meanwhile: a thing that cannot be reached gets no dropped words, and words already showing for it go at once. A thing that comes back to a hand takes the hand that held it, or the other if that one is full; if both are full, what the first hand holds goes to its own `returnsTo`, or is let fall if it has none, and the thing takes that hand. It stays in the hand, with no grip asked of the walker, until that hand next closes and opens. For such a thing the lists are run with the other hand free and with both hands full. After any set-back in the escape the idol is in the walker's hand, wherever it was | A thing is not back at its `returnsTo` (the machete in its sheath, the lantern on its belt hook, the stone disc on the ground in front of the walker, within reach, and the idol in the walker's hand: the hand that held it, or the other if that one is full); the idol comes back to the ground and not to a hand; dropped words show for a thing that cannot be reached; a thing that came back to a hand leaves it before that hand next closes and opens; after a set-back in the escape the idol is not in the walker's hand; a tool rests outside the walker's allowed floor (the `path` view) for longer than that; a state from which the route cannot be finished |

`kit/07-QUALITY-BAR.md`, Machine checks, line 55:

| Check | From | What it reads | What fails it |
| --- | --- | --- | --- |
| The way forward stays shut until the tools are picked up | Phase 2 | `npm run walk` with one list for each tool left behind, and one list for each tool picked up and then let go within reach on the way, walked to the first vine curtain on the boardwalk. It reads which words show there: the `leftBehind` words for a tool never picked up; the `dropped` words, at reading distance, in the direction of the thing, for one picked up and let go (the manager's call, Dec 2, 2026; `kit/02-SUBJECT.md`, The pick-up messages) | The curtain can be cut through while the machete or the lantern is not with the walker; the message that names the missing thing and where it was left does not show (`messages`); the `leftBehind` words show for a thing that was picked up and let go, or no words show |

`kit/07-QUALITY-BAR.md`, Machine checks, line 57:

| Check | From | What it reads | What fails it |
| --- | --- | --- | --- |
| Light comes from a thing | Phase 3, then for each unit as it lands | The `light` view and `parts/PARTS.json`: every light, live or baked, carries the id of a part that can be found in the world (the low sun through the canopy and the fog, the sky, a hole in a roof and the lantern) and belongs to one group of `look.lightGroups`. Each judged view is drawn again with every one of those parts switched off. Fireflies are glow, not lights: each is a small bright point that lights nothing round it, so none belongs to a light group. They are switched off with the lights for this second draw (the planner's call, Dec 2, 2026) | A light with no part or in no group; a judged view that is not black with every source off; any fill or ambient light that no part explains |

`kit/07-QUALITY-BAR.md`, Measures, line 78:

| Measure | Pass line | What it catches |
| --- | --- | --- |
| The hands and the tools, at every tick | No finger inside a tool; a tool does not jump when it is taken, hung or put back; a tool that is not held rides where `hands` says | A tool that floats, snaps or passes through the hand |

`kit/07-QUALITY-BAR.md`, Measures, line 80:

| Measure | Pass line | What it catches |
| --- | --- | --- |
| The pick-up messages over a scripted walk | Each message is inside the view, turned to the walker, in front of everything near it, sized to read at `messages.readDistanceM`, and drawn as `messages.look` says; no line lies across another thing the walker must take; the times in `messages` hold | Words nobody can read; words through a wall; a message that never goes; a panel, a box or a card behind the words |

`kit/07-QUALITY-BAR.md`, Deliverable checks, line 95:

> - Phase 6: the whole-film preview, the freeze logged with its commit, and one still of every unit at its test view beside its picture with its number, taken on the frozen commit (Review stop 3). A unit whose test view stands at no picture's camera ("None" under Beside in the table of Judged views: `alligator` and `hands`) is shown as its still beside its look targets, marked "look targets: what this was made from", not as a camera match. The mark is in the words that go with the pictures, never drawn on a still or on a picture (`AGENTS.md`, Blocked turns).

`kit/07-QUALITY-BAR.md`, Sound checks, line 110:

> - No pick-up message makes a sound: no sound event of a take has a message as its cause. Cues U01 and U02 stay in `sound/cues.json` and are not bought while `messages.look` is floating words. They have no file and no row in `audio/LEDGER.csv`, and their credits stay unspent.

`kit/07-QUALITY-BAR.md`, Judged views, line 121:

> Each unit has one fixed test view, `<unit>.test` in `views`: the camera of its first scene picture, taken from `world/layout.json`. The two exceptions are `alligator.test` and `hands.test`, below. It is judged as a still and as a clip. The look-sample unit has a second view, `boardwalk.look`: the camera of `LOOK`, taken from `world/layout.json`, judged as a still beside `LOOK`, because `LOOK` is Brandon's own look pick and the target of the look. The whole piece is the view `whole.film`. Rule 29 asks for four fixed stills and one fixed clip a scene; one test view a unit is the manager's call for this project (Dec 1, 2026), and the compare stills below carry the rest.

`kit/07-QUALITY-BAR.md`, Judged views, line 131:

> - `boardwalk.look` is taken at the same tick as `boardwalk.test` (the planner's call, Dec 1, 2026): one tick fixes the state of the world for both stills, so they show one state from two cameras. The walker's hands and tools are not drawn in them. The carried light is placed for each still at that still's own camera: where it rides on a walker standing at the camera's place in plan. The builder records the tick and the place of the light in `kit/PROGRESS.md`. A still's take need not be the film's take (the manager's call, Dec 2, 2026).

`kit/07-QUALITY-BAR.md`, Judged views, line 136:

> - The walker's stills are for the critics. They are not added to a review stop: there every unit is shown as its test still beside its picture, and a unit whose test view stands at no picture's camera (`alligator` and `hands`) as its still beside its look targets, marked "look targets: what this was made from" in the words that go with the pictures, not as a camera match.

`kit/07-QUALITY-BAR.md`, Judged views, line 142:

> - A thing with a sheet (`T-A` and on) gets a still of the thing alone on plain grey, laid out as its sheet.

`kit/07-QUALITY-BAR.md`, Judged views, line 146:

| Unit | Views | Beside | The clip, along the performer's path |
| --- | --- | --- | --- |
| `landing` | `landing.test`, the camera of `S01` | `S01` | The boat nudges the dock; the walker steps off, pulls the machete out of the post and lifts the lantern off its hook |

`kit/07-QUALITY-BAR.md`, Judged views, line 148:

| Unit | Views | Beside | The clip, along the performer's path |
| --- | --- | --- | --- |
| `crossing` | `crossing.test`, the camera of `S03` | `S03` | The climb down, the wade with the lantern held up, the stone disc found in the shallows |

`kit/07-QUALITY-BAR.md`, Judged views, line 150:

| Unit | Views | Beside | The clip, along the performer's path |
| --- | --- | --- | --- |
| `gate` | `gate.test`, the camera of `S05` | `S05`; `T-J`, `T-C` | The vines hacked off the door, the disc fitted and turned with both hands, the door rolling aside |

`kit/07-QUALITY-BAR.md`, Judged views, line 157:

| Unit | Views | Beside | The clip, along the performer's path |
| --- | --- | --- | --- |
| `alligator` | `alligator.test`, at the walker's eye height from the walker's stop at the broken end of the boardwalk, see below | None. `S02` and `T-F` are look targets for the animal | It glides past just below the broken end, its eyes shine in the lantern, it slides under |

`kit/07-QUALITY-BAR.md`, Judged views, line 158:

| Unit | Views | Beside | The clip, along the performer's path |
| --- | --- | --- | --- |
| `spider` | `spider.test`, the camera of `S08`; `spider.walker`, the walker's still | `S08`; `T-E` | It drops out of the webs, rears, strikes, flinches from the lantern, is hit, and falls |

`kit/07-QUALITY-BAR.md`, Judged views, line 159:

| Unit | Views | Beside | The clip, along the performer's path |
| --- | --- | --- | --- |
| `hands` | `hands.test`, see below | None. `T-A` and `T-B` are look targets for the tools | The machete drawn, a cut, the machete sheathed; the lantern lifted off the belt hook, held up, and hooked back |

`kit/07-QUALITY-BAR.md`, Judged views, line 162:

> - `alligator.test` is not the camera of `S02`. From that camera the alligator's line through the water is hidden under the planks where it passes the deck, and shows only to the left and to the right of the deck, never whole (the state of the two stills of the look sample, above). It is a view at the walker's eye height (`walk.eyeHeightM`) from the walker's stop at the broken end of the boardwalk, the path point `world/layout.json` gives at [0, -0.7, 40.6], looking down at the water just past the end of the deck, at the tick the alligator glides past below with its eyes shining in the lantern. `S02` and `T-F` are the look targets for the animal (form, hide, eyes, how much of it shows above the water), not for where it swims. The builder places the view and records the place and the tick in `kit/PROGRESS.md` under "Decisions made by the Builder". The still has no picture at its camera, is `formats.captureFovDegrees` wide and is made at `formats.sceneStill` (the manager's call, Dec 2, 2026). At a review stop its still is shown beside its look targets. `boardwalk.test` stays the camera of `S02`.

`kit/07-QUALITY-BAR.md`, Judged views, line 163:

> - `hands.test` has no scene picture. It is the walker's own view, at the walker's eye height (`walk.eyeHeightM`), of both hands with the machete and the lantern held up, taken in the look-sample unit on the performer's path, in that unit's light: on the boardwalk, in the shadow of the trunks where the lantern's light shows. The builder places the view and records the place and the tick in `kit/PROGRESS.md` under "Decisions made by the Builder" (the manager's call, Dec 2, 2026). The still has no picture at its camera, is `formats.captureFovDegrees` wide and is made at `formats.sceneStill`; `T-A` and `T-B` are its look targets. At a review stop its still is shown beside its look targets. What the walker's own hands and arms look like is settled by no picture. The planner's call (Dec 1, 2026): plain bare hands in the look of the pictures' period, no gloves unless a picture shows them, until Brandon says otherwise: the hands are among the things he checks at Review stop 1, with no question of their own.

`kit/07-QUALITY-BAR.md`, Until the sets exist, line 195:

> - The project's score is the lowest unit's number, as always [quality-bar.md, rule 3]. The units are the fourteen in `units`: `landing`, `boardwalk`, `crossing`, `causeway`, `gate`, `logrun`, `roots`, `flooded`, `sideroom`, `heart`, `escape`, `alligator`, `spider` and `hands`.

`kit/07-QUALITY-BAR.md`, Until the sets exist, line 216:

> - Review stop 3 shows, besides the whole-film preview and the live address, one still of every unit at its test view beside its picture, with its number. A unit whose test view stands at no picture's camera ("None" under Beside in the table of Judged views: `alligator` and `hands`) is shown as its still beside its look targets, marked "look targets: what this was made from", not as a camera match. The mark is in the words that go with the pictures, never drawn on a still or on a picture (`AGENTS.md`, Blocked turns). The build is frozen first (`kit/08-BUILD-ORDER.md`, Phase 6 · The whole piece and the film preview): the stills are taken on the frozen commit and the `REVIEW` block names it. The block says in so many words that approving stop 3 accepts every unit shown (`review.stops`, stop 3, `accepts`).

`kit/07-QUALITY-BAR.md`, The severity scale, line 229:

> - Light does not come from a thing: a room or a surface lit with no fire, lamp or opening to explain it. Here the things are the low sun through the canopy and the fog, the sky, the holes in the roofs and the lantern (settled point SP10). The groups in `look.lightGroups` are `sun`, `sky`, `openings`, `lantern` and `dusk`.

`kit/07-QUALITY-BAR.md`, R3 · Surface and detail, line 250:

> Check detail at delivery size. Look for unwanted softness, stretching, seams or inconsistent material. Use full-size crops of the test stills and of the nearest frames of each clip: bark, moss, rotten planks, wet stone, the water's surface and its edge against trunks and posts, vines and roots, the spider's hair, the alligator's hide, the blade of the machete and the glass of the lantern. For `roots`, `spider` and `escape` the crops come from the walker's still, `<unit>.walker`, not from the test still. Also for this project: scattered pieces that visibly repeat; a seam where baked light meets the carried light; a surface that is clean where the pictures show it worn, wet or dirty.

`kit/07-QUALITY-BAR.md`, R8 · Interface (the pick-up messages, the hands, the set-back), line 281:

> - The hands: a fresh reviewer gets the `hands` clip and is asked what is held in each hand, where each tool goes when it is put away, and whether anything jumps, floats or passes through a hand.

`kit/07-QUALITY-BAR.md`, R9 · Alive (the creatures and the performer), line 300:

> - Does the spider flinch from the lantern's light, and does the flinch start on the side the light falls on.

`kit/07-QUALITY-BAR.md`, R9 · Alive (the creatures and the performer), line 301:

> - The alligator, which is seen and never fought, and was not in the planning test: does its wake come before it; does it glide with body and tail working, or slide like a log; do its eyes shine only when the lantern is on them; does it go under without a pop. The small ones: do the fish turn together and scatter from the hand, each a little differently; does the snake pour off the statue; do frogs, bats, fireflies and insects each keep their own time.

`kit/07-QUALITY-BAR.md`, R9 · Alive (the creatures and the performer), line 310:

> - Do the hands reach in curves and settle, or travel straight and stop dead. Are any two reaches alike.

`kit/07-QUALITY-BAR.md`, R9 · Alive (the creatures and the performer), line 311:

> - When something heavy is lifted (the stone disc in two hands, a ring pulled against its stone, the idol), does its weight show.

`kit/08-BUILD-ORDER.md`, Phase 1 · The adventure on paper and the rough cut, line 70:

> Read first: `kit/01-BRIEF.md`, The film; `kit/02-SUBJECT.md`, The route, Mechanisms, Creatures, How danger works and The pick-up messages; `settled` in the config.

`kit/08-BUILD-ORDER.md`, Phase 1 · The adventure on paper and the rough cut, line 74:

> 1. The walk as a state table, kept as data under `src/walk/` with a copy a person can read. In route order, for every area: its states; what the walker must do to move on; every mechanism with what sets it off and what it changes; every set-back with the obstacle it belongs to and where it puts the walker (`danger`); every pick-up message with what shows it and what clears it (`messages`); every creature beat (`creatures`). Its sources are `kit/02-SUBJECT.md`, `world/inventory.json`, `world/layout.json` and `settled`. Where they leave a point open, the table takes the reading of `kit/02-SUBJECT.md`, Points the pictures do not settle, and marks the row.

`kit/08-BUILD-ORDER.md`, Phase 1 · The adventure on paper and the rough cut, line 76:

> 3. The cut list, kept in `cut/`: the nine moments of `film.moments`, in order, cut and not beginning to end. For each shot: its moment, the unit, the picture it is drawn from (by id), what the performer does in it, and its length in whole bars of the grid (`music`). The body is at most `film.bodySeconds` seconds and the film with the prompt opening at most `film.maxSeconds`. The first pick-up message is in moment 1, once.

`kit/08-BUILD-ORDER.md`, Phase 1 · The adventure on paper and the rough cut, line 77:

> 4. The rough cut: `npm run animatic` makes it from the pictures on the cut list, at `formats.preview`, on the grid. It is silent: `music.file` reads "None yet" and no sound is bought yet. The first pick-up message is shown as floating words, the look `messages.look` names: plain serif letters in warm white with a soft dark shadow, and no panel, box or card.

`kit/08-BUILD-ORDER.md`, Phase 2 · Engine and blockout, line 98:

> 4. The pick-up messages test (`kit/02-SUBJECT.md`, The pick-up messages): at the landing, "Take the machete." floats beside the machete in the mooring post and "Take the lantern." beside the lantern on its hook, and each goes when its thing is picked up. The way forward stays shut until all are with him, in a hand or in the place where each rides (the lantern on its hook and the machete in its sheath are with him): the first vine curtain cannot be cut through, and a walker who reaches it without a tool sees the message that names the tool and where it was left; a tool he picked up and let go on the way shows its dropped words there instead. A dropped tool gets its message after `messages.dropSeconds`; past `messages.dropFarM` the words show once at reading distance; a tool out of reach is back after `messages.returnSeconds`, and shows no dropped words meanwhile. Words float in the world near the thing and are never fixed to the screen. Their look is `messages.look`: plain serif letters in warm white with a soft dark shadow, and nothing else. No line lies across another thing the walker must take. A message makes no sound. The reading test is part of this step: the letters are read at `messages.readDistanceM` in the desktop view and in the emulator's view, in the brightest and the darkest place a message floats in, and the test sets the letter size. Where the letters cannot be read against a bright place, the named fallback of `kit/03-METHOD.md`, Words in the world, is tried beside them: the same letters with a stronger shadow, never a card.

`kit/08-BUILD-ORDER.md`, Phase 2 · Engine and blockout, line 100:

> 6. The performer (`kit/03-METHOD.md`, The performer) and `npm run perform`. Its first motion clip is made here on stand-ins: at the landing the performer walks to the mooring post, looks around, pulls the machete out of the post and lifts the lantern off its hook. It is a first look at the motion, not the film. The performer's first whole take is also made here, on the blockout: its whole unhurried play of the route, every stop and the side room included. Its length is read from its input list (`npm run walk` reports it) and measured against `walk.minPlayMinutes`. If it runs short, the build first takes the named fallback of `kit/03-METHOD.md`, The performer (more time at what already stands; nothing padded, the walker not slowed, nothing added), and measures again; if it is still short, one `FOR THE MANAGER:` line with the length. The build takes this fallback itself, without asking, and logs it; the length of the play is the eleventh row of `method.unknowns` (the manager's call, Dec 2, 2026). A short play holds no gate: the phase's other checks decide whether the phase is done, the build goes on, and the manager answers by addendum.

`kit/08-BUILD-ORDER.md`, Phase 2 · Engine and blockout, line 106:

> Done when: build, tests, `determinism` and `hostcheck` green; `npm run walk` ends in the last state from inputs, and every set-back list ends where it should; the lists of step 3 that show the three logs can be passed green, with the builder's line and the swing's time, phase and width logged; the pick-up message tests green, with stills of the messages in both views kept and the letter size the reading test set recorded; the creature checks of step 5 green; the length of the performer's first whole take recorded beside `walk.minPlayMinutes`, and, if it is short, the fallback of step 6 taken and logged, the take measured again, and the line to the manager sent if it is still short (a short play does not hold this gate); the blockout plays from the deployed address; every part registered; judged list written.

`kit/08-BUILD-ORDER.md`, Phase 3 · The look sample (quality team), line 121:

> - The hands and the tools that the human-motion clip shows: by the build team, with their surfaces by the quality team, to the finish that clip needs. `hands` stays a unit of Phase 4 for the rest.

`kit/08-BUILD-ORDER.md`, Phase 3 · The look sample (quality team), line 130:

> - The carried light (Light and the carried light): the look sample is outdoors and has no dark inside, so the test has two parts, as that part has them. On the boardwalk, the lantern held up in the shadow of the trunks. And one bay of the log run's wall and floor, built ahead of its unit as a dark test piece and lit by the lantern alone.

`kit/08-BUILD-ORDER.md`, Phase 3 · The look sample (quality team), line 136:

> Two test views stand at no picture's camera. The builder places both in this phase, in the look-sample unit, and records the place and the tick of each in `kit/PROGRESS.md` under "Decisions made by the Builder" (the manager's calls, Dec 2, 2026). Each has `beside: "none"` in `views` and a list `lookTargets` of the pictures the critics read for the look of the thing. Its still is made `formats.captureFovDegrees` wide, at `formats.sceneStill`, with no picture at its camera. `hands.test` is the walker's own view, at `walk.eyeHeightM`, of both hands with the machete and the lantern held up, on the performer's path on the boardwalk, in the shadow of the trunks, where the lantern's light shows. Its `lookTargets` are `T-A` and `T-B`. `alligator.test` is a view at `walk.eyeHeightM` from the walker's stop at the broken end (`world/layout.json`), looking down at the water just past the end of the deck, at the tick the alligator glides past below with its eyes shining in the lantern. It is not the camera of `S02`, from which the planks hide the alligator's line where it passes the deck. Its `lookTargets` are `S02` and `T-F`: they are read for the look of the animal, not for where it swims. `boardwalk.test` stays the camera of `S02`.

`kit/08-BUILD-ORDER.md`, Phase 3 · The look sample (quality team), line 138:

> The two stills of the look sample, `boardwalk.look` and `boardwalk.test`, are taken at one tick, and that tick fixes the state of the world for both. The walker's hands and tools are not drawn in them. The carried light is placed for each still at that still's own camera: where it rides on a walker standing at the camera's place in plan. The builder records the tick and the place of the light in `kit/PROGRESS.md`. A still's take need not be the film's take. The state here: the vine curtain is cut and its pieces lie on the planks. The tick lies within the walker's 8 s stop at the broken end (`world/layout.json`): the alligator, on its line, has passed the deck's end and glides off to the right of the deck, and the builder picks the tick, through both cameras, at which most of it shows from the camera of `LOOK`. It is whole in neither still. The builder checks this in the scene and logs what it finds (the manager's call, Dec 2, 2026; `kit/07-QUALITY-BAR.md`, Judged views).

`kit/08-BUILD-ORDER.md`, Phase 3 · The look sample (quality team), line 142:

> It writes "Look lock" in `kit/PROGRESS.md`: settings, what worked and its cost, the result of every method test with its numbers, and recipes for black water, fog and rays, rotten wood, moss, trunks, roots and vines, worn stone, the lantern's light and creature skin, for the units of Phase 4. `config/look.json` does not exist at the start: the quality team creates it in this phase, with the keys `look.note` lists (`kit/05-ARCHITECTURE.md`, The config).

`kit/08-BUILD-ORDER.md`, Phase 3 · The look sample (quality team), line 144:

> Review stop 1 is delivered when the sample is `clear` or a quarter of the quality hours are used, whichever comes first, but never while a stand-in is left in the look-sample unit or shows in anything the stop shows: a place is never a stand-in in anything Brandon is asked to judge (`AGENTS.md`, What matters most). A status may show a stand-in, named as a stand-in. A review stop never shows one (`AGENTS.md`, Showing the work). The quarter is the planner's call (Dec 1, 2026); that no stand-in may be left is the manager's call (Dec 2, 2026). If a quarter of the quality hours pass first, the quality team spreads to every unit as rule 50 says, one `FOR THE MANAGER:` line says the stop is waiting on the sample, and the stop is delivered as soon as no stand-in is left in the look-sample unit or shows in anything the stop shows, with the sample's number as it then stands (the manager's call, Dec 2, 2026). The walker's hands are in the human-motion clip. No picture settles how they look (`kit/02-SUBJECT.md`, Points the pictures do not settle), so this stop is where his eye first falls on them. `LOOK` is not the target for its alligator, its vine stems or its carved heads: `S02`, `T-F`, `T-G` and `T-H` show them as built (`settled`, SP14; `kit/06-ASSETS.md`, Settled differences).

`kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units, line 158:

> 1. `hands`, from the start: the machete and the lantern are in every view (`T-A`, `T-B`), with where each rides when it is not held, and the stone disc and the idol in the hand (`hands`). What the human-motion clip of Phase 3 shows of the hands and the tools is built there first, to the finish that clip needs.

`kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units, line 177:

> Brandon receives: each unit's still beside its picture as it lands, and the live address. A unit whose test view stands at no picture's camera (`beside: "none"` in `views`; here `alligator` and `hands`) comes as its still beside its look targets, marked "look targets: what this was made from", not as a camera match. The mark is in the words that go with the pictures, never drawn on a still or on a picture (the manager's call, Dec 2, 2026).

`kit/08-BUILD-ORDER.md`, Phase 6 · The whole piece and the film preview, line 220:

> Brandon receives, as Review stop 3: the whole-film preview; the live address; and one still of every unit at its test view beside its picture, each with its number, taken on the frozen commit. A unit whose test view stands at no picture's camera (`beside: "none"` in `views`; here `alligator` and `hands`) is not shown alone. It is shown as its still with its look targets beside it (`lookTargets` in `views`), marked "look targets: what this was made from", not as a camera match: Brandon judges the alligator and the hands against the pictures they were made from (the manager's call, Dec 2, 2026). The mark is in the words that go with the pictures, the `Attached files:` line of the `REVIEW` block, never drawn on a still or on a picture (`AGENTS.md`, Blocked turns). The block names the frozen commit and says in so many words that approving this stop accepts every unit it shows (`review.stops`, `accepts`). It gives the length of the performer's whole play in minutes and seconds, beside `walk.minPlayMinutes`.

`kit/08-BUILD-ORDER.md`, After the review, line 257:

> Log his approval in his words with the date, and his choices (a sound model, if he names one; his notes on the sound test at stop 2; anything he says about the walker's hands at stop 1), then carry on. A sound model he names, a cap, or his approval of the sound test at stop 2, is logged under "Notes from Brandon" in `kit/PROGRESS.md` and sent to the manager in one `FOR THE MANAGER:` line. It reaches the config only by the manager's addendum (the model's name in `elevenlabs.soundModel` and his words with their date in `elevenlabs.soundModelWords`; his approval of the sound test, with its date, in `elevenlabs.soundTest.approvedWords`, with the cap), and no buying starts on his quoted words alone (the manager's call, Dec 2, 2026; `kit/12-SOUND.md`, 5. Spending). Once he has named a model, nothing more is bought on rows 2 to 5 of `elevenlabs.order` until the addendum (Phase 5, "A cap that arrives later"). His approval of stop 3 accepts every unit the stop showed: write `Accepted by Brandon` with his words and the date beside each unit in `kit/PROGRESS.md`, end the quality work [HOUSE-RULES 3c], stop the quality clock and report the hours left as unused (`kit/07-QUALITY-BAR.md`, The critics). That is meant: approving stop 3 ends the quality work, and the hours left go unused (the manager's call, Dec 2, 2026). A review item never causes a second stop; one not done is listed in the final block.

`kit/09-QA-GAUNTLET.md`, The product, line 31:

| # | Path | Expected | Evidence |
| --- | --- | --- | --- |
| 2 | Enter with mouse and keys | The walker stands at the start, in the boat at the landing. One message floats beside each thing to carry, as floating words with no panel (`messages.look`): "Take the machete." at the mooring post and "Take the lantern." at its hook. Each goes when its thing is picked up. None makes a sound | Clip; the state before and after |

`kit/09-QA-GAUNTLET.md`, The product, line 32:

| # | Path | Expected | Evidence |
| --- | --- | --- | --- |
| 3 | Go on without each tool in turn | The first vine curtain cannot be cut through while the machete or the lantern is not with the walker. A message names the missing thing and where it was left. A tool picked up and let go on the way shows its dropped words there instead | One take a tool; stills of the messages |

`kit/09-QA-GAUNTLET.md`, The product, line 37:

| # | Path | Expected | Evidence |
| --- | --- | --- | --- |
| 8 | The creatures | The spider drops when the webs are cut, rears before each strike, flinches from the lantern's light, and falls after the hits in `creatures`. The alligator is seen at the landing, glides past the broken end and shows its eyes in the crossing; it cannot be hit and never touches the walker. Each does what `creatures` says and never what `creatures` says it never does | Clips; test report |

`kit/09-QA-GAUNTLET.md`, The product, line 39:

| # | Path | Expected | Evidence |
| --- | --- | --- | --- |
| 10 | A tool where it cannot be reached | Each tool, and each thing of `messages.neededLater`, is dropped or thrown into every such place it can be carried to. The known places are those of `messages.unreachable`: in the deep pool of the flooded room past its kerb, in the water beside the boardwalk or the causeway away from the path, behind a shut door, under the water of the escape. The shut door of the tests is the round door once it has rolled shut. The crossing is waist-deep and a tool dropped there on the way in is within reach, so it is not one of them. In the escape a thing that has gone under the rising water counts as out of reach whatever the depth: nobody is asked to stop and feel for it. After `messages.returnSeconds` it is back at its `returnsTo` (the machete in its sheath, the lantern on its belt hook, the stone disc on the ground in front of the walker, within reach, and the idol in the walker's hand: the hand that held it, or the other if that one is full), with no message. A thing that comes back to a hand takes the hand that held it, or the other if that one is full; if both are full, what the first hand holds goes to its own `returnsTo`, or is let fall if it has none. It stays in the hand, with no grip asked of the walker, until that hand next closes and opens. After any set-back in the escape the idol is in the walker's hand. The route can still be finished. | Test report |

`kit/09-QA-GAUNTLET.md`, The product, line 41:

| # | Path | Expected | Evidence |
| --- | --- | --- | --- |
| 12 | The state before the walker acts | At first entry every place is in the state before the action: the machete is in the mooring post and the lantern on its hook, the vine curtain closes the boardwalk, the vines close the causeway and cover the door, the round door is shut, the roots cover the murals, the webs are whole, the idol is held in the roots | The state at each first entry; stills |

`kit/09-QA-GAUNTLET.md`, The product, line 50:

| # | Path | Expected | Evidence |
| --- | --- | --- | --- |
| 21 | Words and marks | The only words in the world that are not part of a thing (a page, a carving, a painted wall) are the pick-up messages, in English, each floating in the world as `messages.look` says (plain letters with a soft shadow; no panel, box, tag, card, underline, arrow, glow or icon) and none fixed to the screen. No bar, counter, number, crosshair, button or menu over the picture | A sheet of frames from the whole walk, unmarked; the machine checks of `kit/07-QUALITY-BAR.md`, Machine checks |

`kit/09-QA-GAUNTLET.md`, The picture, line 57:

> - Every judged view of `kit/07-QUALITY-BAR.md`, Judged views, captured fresh from the frozen commit: each unit's test still at the film tier beside its picture and at that picture's size (a unit whose test view stands at no picture's camera, `alligator` and `hands`, beside its look targets, marked "look targets: what this was made from" in the words that go with the pictures, never drawn on a still or on a picture), `boardwalk.look` beside `LOOK`, the walker's stills of the three low views (`roots.walker`, `spider.walker`, `escape.walker`), each unit's clip, every compare still, and `whole.film` at the preview tier and `formats.preview`.

`kit/09-QA-GAUNTLET.md`, The picture, line 58:

> - One still of every unit at its test view beside its picture, with its number, as shown at Review stop 3. A unit whose test view stands at no picture's camera (`alligator` and `hands`) is shown as its still beside its look targets, marked "look targets: what this was made from" in the words that go with the pictures, never on a still or on a picture, and not as a camera match. Those stills were taken on the frozen commit, which the `REVIEW` block of stop 3 names. If a note of his moved the freeze, they are the stills of the last freeze.

`kit/09-QA-GAUNTLET.md`, The film, sound and card, line 80:

> - The nine moments come in the order of `film.moments`. The first pick-up message is shown once, in moment 1 (the boat arrives), and nowhere else.

`kit/09-QA-GAUNTLET.md`, The film, sound and card, line 94:

> - No pick-up message makes a sound. Cues U01 and U02 have no file and no row in the ledger while `messages.look` is floating words.

`kit/10-KICKOFF.md`, What you will see, in order, line 59:

> 6. Phase 4, as each lands: every other unit beside its picture. Two of them, the alligator and the hands, have no picture taken from that spot. Each comes beside the pictures it was made from, marked so.

`kit/10-KICKOFF.md`, What you will see, in order, line 61:

> 8. Review stop 3 (Phase 6): the preview of the whole film, the live address, and one still of every unit beside its picture, each with its number. Two of them, the alligator and the hands, have no picture taken from that spot. Each comes beside the pictures it was made from, marked so. The stop is made from the frozen build: the commit the preview was cut from. Approving it accepts every unit shown.

`kit/10-KICKOFF.md`, The three review stops, line 80:

| Stop | What to check | What waits for your answer |
| --- | --- | --- |
| 1 | Whether the boardwalk looks like its picture and like your look pick: the black water, the fog, the rays through the canopy. Whether the motion clip looks like a person is doing it. Your words, Dec 1, 2026, 6:26 PM MT: "It needs to feel fluent smooth with style." The clip is made again until you say it feels human. How many rounds that takes is UNKNOWN. Also here: the walker's own hands, which no picture settles | Recording the full film |

`kit/10-KICKOFF.md`, The three review stops, line 82:

| Stop | What to check | What waits for your answer |
| --- | --- | --- |
| 3 | The whole film as a preview, and the world at its live address. With them comes a still of every unit beside its picture, with its number. Two of them, the alligator and the hands, have no picture taken from that spot. Each comes beside the pictures it was made from, marked so. How loud things sit against each other: the preview is the first mix you hear. Approving this stop accepts every unit shown and ends the quality work: hours still left on the quality clock go unused [HOUSE-RULES.md rule 3c] | The final render and the words `BUILD COMPLETE` |

`kit/10-KICKOFF.md`, The three review stops, line 88:

> Stop 1 is never sent while a stand-in shape is left in the look-sample unit or shows in anything the stop shows. A status may show a stand-in, named as a stand-in. A review stop never shows one. The two stills look down the boardwalk toward the temple, and they have in sight the water beyond the broken end, the causeway and the temple front; a clip that looks back has the landing in sight. So those parts of the places around the boardwalk are built for this stop too, to the finish the stop's frames need; they are finished later, with their own units. The hands and the tools that the human-motion clip shows are built for it as well. If a quarter of the quality hours (`quality.hours`) pass first, the manager is told that the stop is waiting on the sample, and the stop comes as soon as no stand-in is left in the look-sample unit or shows in anything the stop shows (`kit/08-BUILD-ORDER.md`, The three review stops).

`kit/10-KICKOFF.md`, Things only you decide, line 209:

> - Stop 1: your approval, or your notes. What to check there: whether the film looks played by a person, whether the boardwalk is right, and the walker's hands. Only your word passes the place; no number can (see "The three review stops"). The planner's call (Dec 1, 2026) until you say otherwise: plain bare hands, no gloves.

`kit/10-KICKOFF.md`, Things only you decide, line 216:

> - The look of the pick-up messages. The manager's pick from the design study (Dec 1, 2026), which has been shown to you, is floating words: plain letters in warm white with a soft dark shadow, and no panel (`messages.look`). Your words on the picture of it, Dec 1, 2026, 11:51 PM MT: "These look great!" That picture is a Desert Tomb Expedition design study. The look is one look for both projects, and this project has no picture of it. The build uses it. It is yours to change at any time.

`kit/12-SOUND.md`, 2. The direction, line 24:

> - A big moment is built from layers (the crack, the body, the rumble, the debris), each its own file, so it keeps its weight on laptop speakers as well as in a headset. A big mechanism is a start, a moving loop and a stop, so it lasts exactly as long as the walker's hands take.

`kit/12-SOUND.md`, 3. The list, line 40:

| Group | Cues | Files | Seconds | Credits for one take of each file |
|---|---|---|---|---|
| H. Machete and lantern | 25 | 70 | 54.7 | 621 |

`kit/12-SOUND.md`, 8. In the world, line 161:

| Bed | Where it plays (the list's words, with the units) |
|---|---|
| A07 Lantern flame | Soft hiss of an oil lantern, close. On the lantern, always. Units: `hands`, everywhere |

`kit/12-SOUND.md`, 8. In the world, line 162:

| Bed | Where it plays (the list's words, with the units) |
|---|---|
| A08 Insects at the lantern | A small swarm circling the glass. On the lantern, outside. Units: `hands`, outside |

`kit/12-SOUND.md`, 8. In the world, line 194:

> - Fire. His 7:06 PM words name fire burning. In this world the one fire is the lantern's flame: a bed on the lantern itself, always (A07), with insects at the glass outside (A08, L09).

`kit/12-SOUND.md`, 8. In the world, line 195:

> - The walker's own actions. Group H is what the machete and the lantern do: drawn and sheathed, swung, cutting vine, root, web, rope and reed, hitting stone, wood, water and the spider, clipped to the belt, dropped and picked up. Group P is the things picked up: loose stones thrown into water and onto stone, wood and mud, the journal, the old tools, the stone disc and the idol. In water the walker's body is heard too: wading, climbing in and out, a hand through water, the head going under and coming up (group F).

`kit/12-SOUND.md`, 8. In the world, line 197:

> - The mechanisms. A big move plays its start, then its moving loop for as long as the walker's hands keep it moving, then its stop.

`kit/12-SOUND.md`, 8. In the world, line 199:

> - A pick-up message makes no sound. The message look is floating words (`messages.look`, "floating words, warm white, soft shadow, no panel"): letters and nothing else, so nothing in the world makes a sound for one (the manager's call, Dec 1, 2026; `kit/02-SUBJECT.md`, The pick-up messages). U01 and U02, the list's rows for a message appearing and clearing, stay in `sound/cues.json` so that the ids and the counts do not shift, and the list marks them not bought. They are not bought while `messages.look` is floating words. Their credits stay unspent, and they do not hold the order.

`kit/addenda/005-calls-of-the-night-sound-test-parts.md`, Part D · Pictures, capture, the cut, the film, line 64:

> Rule 21. The film shows the first pick-up message only (`kit/01-BRIEF.md`, The nine moments). The take of the film is recorded with the other messages not drawn, by a switch that belongs to the take alone and that the world a visitor walks never reads. The switch is logged with the take, and the cut list says so in one line at its foot.

`kit/addenda/005-calls-of-the-night-sound-test-parts.md`, Part J · What a part is made of, line 171:

> Rule 56. What a gate reads. A gate or a check that counts parts reads what a `built` part is made of, and not its mark alone. For a part that its section has made by Blender script (a place, a hero thing, a creature's body, the hands and the tools, the pieces of a room that breaks) and for the baked light that is: the model, the maps or the light sheets on `main` that the scene loads; the script that made them, on its work branch, named with its commit (addendum 004, rule 13); and a row in `ASSETS.md` for what came from outside. The gate fails on a `built` part of that kind whose files are not on `main`, or whose row does not name the branch and the commit that made them. The parts check of `kit/05-ARCHITECTURE.md`, Placeholders, stands beside it.

`kit/addenda/006-a-status-and-its-turn-cue-list.md`, Part C · The cue list of Swamp Temple Expedition, and three readings, line 39:

> - New, six cues, each with its row in the file: H26 Lantern set down or dropped into water (1 file, Must); H27 Tool set down or dropped in mud and shallows (2 files, Should); P16 Heavy stone thing dropped into water (2 files, Should); P17 Stone disc or idol picked up again (2 files, Should); P18 Something lands in reeds or leaf litter (2 files, Could); M20 Disc comes to rest (2 files, Must).

`kit/addenda/006-a-status-and-its-turn-cue-list.md`, Part C · The cue list of Swamp Temple Expedition, and three readings, line 40:

> - Changed: A08, new words: it plays while the lantern is held up, outside, in the hall of roots and in the heart. H14, new words: a swing into water, or into the shallows and the soft mud under them. H23, new words: it carries the lantern picked up by its handle as well. P06, new words, and a second file: one for picked up, one for put down. P15, new words: on stone, or on the wood of the boat. F14, new words: it carries the squeeze through the last gap of the round door as well. M17, new words: pulled under the water it is the same file, muffled by the engine. No name of a cue changed, because the walk's table finds a cue by its name.

`kit/addenda/006-a-status-and-its-turn-cue-list.md`, Part C · The cue list of Swamp Temple Expedition, and three readings, line 45:

> - A08. Wherever the lantern is held up outside, in the hall of roots or in the heart, a small swarm of moths and gnats gathers at the glass within a few seconds and circles it, lit by it; when the lantern goes back on the belt they thin away. A08 comes up and dies away with the swarm, on the lantern.

`kit/addenda/006-a-status-and-its-turn-cue-list.md`, Part C · The cue list of Swamp Temple Expedition, and three readings, line 46:

> - L09. While the swarm is at the glass, now and then and not more than once in half a minute, one moth flies into the glass and taps it. On the lantern.

`kit/addenda/006-a-status-and-its-turn-cue-list.md`, Part C · The cue list of Swamp Temple Expedition, and three readings, line 56:

> - The machete swung into earth: no cue; the world has no bare earth, and the mud under the shallows is carried by H14.

`kit/addenda/006-a-status-and-its-turn-cue-list.md`, What it changes, line 94:

> - `kit/12-SOUND.md`, lines 162 and 194 (A08 at the lantern, outside): read with the row of A08 in rule 11. `kit/05-ARCHITECTURE.md`, line 119, and `kit/03-METHOD.md`, line 71, are what rule 15 rests on. No word of them changes.

`kit/addenda/007-the-card-third-version-figures-cue-row.md`, Part B · Figures: a face and hands may start from a human base, line 118:

> Rule 11. The route. The head, the hands and the body of a figure start from an outside human base under CC0 and are shaped by script.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 19:

> - Now the leg to the point clears that post by 0.11 m. The leg after it clears "Dock post, centre far" by 0.11 m, the leaning post by 0.13 m and "Giant trunk beside the dock (left of the boardwalk)" by 0.23 m, where that was 0.06 m. The 0.10 m at the near mooring post is as it was: there the walker stops, pulls the machete and lifts the lantern.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 94:

> - `kit/08-BUILD-ORDER.md`, line 100, holds for Phase 2: the first clip is the landing, with the machete and the lantern, on stand-ins. The lead read it so, and preview 03 stands.
