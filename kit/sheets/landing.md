# The sheet of the unit `landing`

This sheet gathers what the kit says of this one unit, each line with its file and heading. It adds nothing: where the sheet and a kit file differ, the kit file is the plan (`kit/05-ARCHITECTURE.md`, Folders; `AGENTS.md`, Memory). It is made again after any addendum that names the unit, and read at the start of every task on the unit and after a compaction (`kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units). Each line was copied from its file by its number, by a script; a quoted line is the kit's own, word for word. A line is copied where it is the row of the unit's area (area 1) in a table of `kit/02-SUBJECT.md`, where it names the unit, its picture (`S01`), its things (the boat, the dock, the mooring post) or its small life (the frogs, the fireflies) by name, or where it is a rule for every unit; a row of another area that names the unit is not copied and is listed at the end.

Gathered for the unit's owner (`kit/PROGRESS.md`: `src/scenes/` from the landing to the gate, `scenes_near_builder`) by `hero_second_builder`, Dec 9, 2026, 2:29 PM MT. The gathering changes no ownership and no folder.

The unit's owner has not read this sheet (the lead's ruling of Dec 9, 2026, 3:56 PM MT).

A second reader has read the copied lines of this sheet (`reading-n3615.md` on `agent/hands-report`, commit `cd9a4c78d`). By the lead's ruling of Dec 9, 2026, 7:18 PM MT, a row that begins "Not settled:" stands under a copied line and names what reads against it; such a row is no line of the kit and settles nothing. No line is taken out of this sheet.

## The unit in the config

`config/showcase.json`, `units.landing` (without `build`, the build's own numbers):

```json
{
  "name": "The landing",
  "area": "1",
  "lookSample": false,
  "what": "the flat boat, the rotten dock and its mooring posts, open black water, giant trunks and fog; where the machete and the lantern are picked up and the alligator's wake is first seen",
  "keys": [
    "S01"
  ],
  "pending": []
}
```

## The route

`kit/02-SUBJECT.md`, The route, line 47:

> Sizes in the tables are the World Inventory's ESTIMATED ones. `world/layout.json` is ruled and final, and it wins over any size in this file (SP4). Where a number is copied from it, the text says "from `world/layout.json`". It is copied so that this file can be read; the layout stays the source.

`kit/02-SUBJECT.md`, The route, line 54:

> - A picture shows a place at one moment. Where the walker does something first (cuts, brushes, lights, pries, pulls), the place starts in the state before it, and the picture shows the state after it (SP1).

`kit/02-SUBJECT.md`, The route, line 60:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 1 | The landing | 01 | ESTIMATED 16 m long (boat bow to where fog hides the boardwalk), 2.5 m wide (landing platform); boardwalk beyond ESTIMATED 1.2 m wide. Open to the sky; trunks ESTIMATED over 15 m. Settled (SP4), from `world/layout.json`: the dock platform is 4.0 m by 2.5 m. The ESTIMATED 1.2 m is the first run of the boardwalk, 6.4 m long, from the platform to the first bend. | Open swamp water with an L-shaped rotten dock: a landing platform and a narrower boardwalk leading off between giant buttressed trunks. Flat boat at the near corner, mooring posts, hanging moss, duckweed, pale roots and a sunken plank under the surface, low fog. | Boat drifts in, nudges the dock, rocks as the walker steps off. Alligator wake (outline: crosses behind you; inventory: picture has it ahead and to the left, ESTIMATED 15 m from the bow). Slow ripples. Frogs jump, fireflies start up (not pictured). | Step off. Pull the machete out of a mooring post. Lift the lantern off its hook. |

`kit/02-SUBJECT.md`, The route, line 72:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: area 2, "What moves or changes" (SP6); area 3, "What moves or changes" (SP7); area 4, "What moves or changes" (SP7, SP3); area 6, "What it is and how it looks" (SP8); area 7a, "What it is and how it looks" (SP10); area 9, "What moves or changes" (SP12, SP13, SP16); area 2a, "Space" (SP5, SP4); area 3, "Space" (SP4); area 4, "Space" (SP4); area 5, "Space" (SP4); area 6, "Space" (SP4); area 7, "Space" (SP15, SP4); area 7, "What the walker does" (SP15); area 7a, "Space" (SP4); area 8, "Space" (SP4); area 9, "Space" (SP4); area 1, "Space" (SP4); area 2, "Space" (SP4). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: area 5, "What moves or changes"; area 6, "What moves or changes"; area 9, "What moves or changes"; area 2a, "What moves or changes". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): area 5, "What moves or changes"; area 2a, "What moves or changes". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, The route, line 76:

> - Area 1: the alligator's wake crosses behind the boat, as the outline has it, and the walker turns to see it. The picture shows it ahead and to the left.

## Mechanisms

`kit/02-SUBJECT.md`, Mechanisms, line 94:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Machete in the mooring post | 1 | The walker's hand. | Pulled out of the wood; ESTIMATED 0.15 m of blade is buried in the post top. | Machete; mooring post | 01; thing A |

`kit/02-SUBJECT.md`, Mechanisms, line 95:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Lantern hooks | 1, all | The walker's hand. | Lifted off the post hook. Hooks onto the belt with one motion and keeps lighting from there; lifted off again at any time to hold the light up. | Lantern with a wire handle; iron hook on the mooring post; hook on the walker's belt (not pictured) | 01; thing B |

`kit/02-SUBJECT.md`, Mechanisms, line 108:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Small reactions | all | The walker coming near. | Frogs jump, bats burst out, the snake moves off, fish scatter from the hand. | Frogs; bats; snake; fish | 10 |

## Creatures

`kit/02-SUBJECT.md`, Creatures, line 118:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Big alligator | 1 in areas 1, 2 and 2a; "alligators" (more than one) in area 9. Ruled (the manager's call, Dec 2, 2026): one on the way in (areas 1, 2 and 2a); two in the escape: the big one and one more, the two pairs of eyes of `S14`. The 3 or 4 dark shapes in the wave are logs and wreckage, not animals. | ESTIMATED 3.5 to 4 m long. This figure is loose: scenes show only eye bumps, nostrils and scute tips above the water; thing F shows it whole with nothing of known size beside it. | Areas 1, 2, 2a and 9 (scenes 01, 02, 03, 14; thing F) | Dark olive-black wet hide with rows of raised back scutes; eyes shine orange in the light. | Its wake crosses the water at the landing. Glides past just below the broken boardwalk end and slides under. Eyes shine once more in the crossing. Alligators scatter from the wave. Outline open choice: one lunge; the outline as written: seen, never fought. Settled (SP6): first seen far off, as in the picture, then it glides past the broken end just below the walker. It is never fought. |

`kit/02-SUBJECT.md`, Creatures, line 122:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Frogs | not settled (not given) | not settled (UNKNOWN: not pictured) | Area 1, the landing (not pictured) | not settled (UNKNOWN: not pictured) | Heard or seen at the landing. Frogs jump (small reactions). |

`kit/02-SUBJECT.md`, Creatures, line 123:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Fireflies | about 20 to 25 points in scene 14 | Points of light. | Area 1 (outline; not pictured there); area 9, among the trunks (scene 14) | Yellow-green glow. Ruled (the manager's call, Dec 2, 2026): glow, not lights. Each is a small bright point that lights nothing round it, so none belongs to a light group. | Starting up at the landing. Drift among the trunks at dusk. |

`kit/02-SUBJECT.md`, Creatures, line 130:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: row Big alligator, "How it moves" (SP6); row Giant spider, "Size" (SP4). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: row Giant spider, "How it moves"; row Big alligator, "How many"; row Fireflies, "How it looks"; row Bats, "How it moves"; row Things that brush past under the water, "How it moves". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): row Bats, "How many"; row Bats, "Size"; row Bats, "Where"; row Bats, "How it looks"; row Things that brush past under the water, "How many"; row Things that brush past under the water, "Size"; row Things that brush past under the water, "How it looks". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, Creatures, line 132:

> Two creatures are units of their own, the big alligator (`alligator`) and the giant spider (`spider`). What each does, the hits it takes to fall and what it never does are in `creatures`. The alligator is a presence: it is seen, and it never touches the walker. There is one on the way in, the big one. In the escape there are two, the big one and one more, the two pairs of eyes of `S14`: they scatter from the wave in the water of the crossing as the boat passes (cue C05). The 3 or 4 dark shapes in the wave are logs and wreckage, not animals. The small life (the snake, the fish, frogs, fireflies, bats, insects, snails, the wading bird) belongs to the unit of the area it lives in. How a creature is made to move like an animal: `kit/03-METHOD.md`, The creatures.

`kit/02-SUBJECT.md`, Creatures, line 138:

> - The fireflies are glow, not lights: each is a small bright point that lights nothing round it, so none belongs to a light group (`look.lightGroups`).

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

`kit/02-SUBJECT.md`, Light by area, line 163:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 1 | Low sun at the upper right, behind the trunks: gold-white, broad shafts through the fog fanning down to the left. | Lantern flame, warm orange, lights only its glass, the post face and a little of the deck. Fog and sky glow, pale grey-gold, cooler at the left, the fill light. | Once lifted the lantern travels with the walker. Left dark: near sides of trunks and posts, the water under and to the right of the dock. |

`kit/02-SUBJECT.md`, Light by area, line 188:

> A room is never lit by a light that comes from nothing. Every pool of light in the tables has its thing: the sun, a hole in the roof that lets its light in, or the walker's lantern. No fire stands anywhere in this world but the lantern. How the light is made: `kit/03-METHOD.md`, Light and the carried light. The `light` diagnostic view shows it. In this project the `fires` diagnostic view shows which sun shafts are on: `fires` in `world/layout.json` holds the sun shafts, since no fire stands here (`kit/04-LOOK.md`, 9. Diagnostic views).

## Air and surface effects by area

`kit/02-SUBJECT.md`, Air and surface effects by area, line 194:

| Area id | Effects |
|---|---|
| 1 | Low fog, thick between the trunks, things fade out at ESTIMATED 40 m; light shafts in the fog; ripples, wake and reflections on dark water; duckweed and algae on the water and deck boards; fireflies and frog calls (outline; not pictured). |

## Materials

`kit/02-SUBJECT.md`, Materials, line 211:

> - Wood, bark and roots (8): Swamp trunk bark; Dock and boardwalk wood; Boat wood; Spiked log: bark, cut end and spikes; Pale root bark of the temple tree; Hanging root curtain; Bark of the heart tree; Cracked grey root bark

`kit/02-SUBJECT.md`, Materials, line 213:

> - Water and silt (5): Black swamp water; Brown shallow water; Brown flood water; Dusk surf and foam; Silt floor

`kit/02-SUBJECT.md`, Materials, line 216:

> - Cloth, rope, leather and paper (4): Hemp rope; Khaki cloth; Sheath leather; Journal paper

`kit/02-SUBJECT.md`, Materials, line 220:

> The picture and the crop that show each material best are in `world/inventory.json`.

## What the walker can do

`kit/02-SUBJECT.md`, What the walker can do, line 228:

| What the walker does | With | What answers |
| --- | --- | --- |
| Pulls the machete out of the mooring post, lifts the lantern off its hook | A hand | Its pick-up message goes |

`kit/02-SUBJECT.md`, What the walker can do, line 240:

| What the walker does | With | What answers |
| --- | --- | --- |
| Comes near small life | Nothing | Frogs jump, bats burst out, the snake moves off, fish scatter from the hand |

## The units

`kit/02-SUBJECT.md`, The units, line 386:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `landing` | The landing | 1 | Phase 4 | The boat, the dock and its mooring post with the machete and the lantern, the open water and the trunks round it | `S01` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 402:

> - The fixed stills and the clip of every unit: `kit/07-QUALITY-BAR.md`, Judged views. Every unit has a test view, `<unit>.test` in `views`. The look-sample unit also has `boardwalk.look`, at the camera of `LOOK`, beside `LOOK`. The units `roots`, `spider` and `escape` also have a walker's still each (`roots.walker`, `spider.walker`, `escape.walker`); Framing checks tells why.

## Views no picture shows

`kit/02-SUBJECT.md`, Views no picture shows, line 417:

| Area id | Views missing |
|---|---|
| 1, 2, 2a, 3 | 7: views back: the boat from the dock, the broken boardwalk from the crossing, the crossing from the top of the steps |

`kit/02-SUBJECT.md`, Views no picture shows, line 435:

| Area id | Views missing |
|---|---|
| all | 29: small life: frogs, bats, the snake, insects round the lantern, fish scattering from a hand |

`kit/02-SUBJECT.md`, Views no picture shows, line 439:

> Before it builds one of these views, the builder makes a working picture for it, in the look of the keys, and logs it (`kit/06-ASSETS.md`, Generated and working pictures). A working picture guides the build. It is never a critic target and never shown to Brandon as approved.

## Points the pictures do not settle

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 449:

> 7. The boat's bow: square in scene 01, pointed in scene 14.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 454:

> 12. Where the boat waits at the end and how it got there from the landing.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 475:

> - Point 12: the flood lifts the boat off its mooring, and the water running in toward the temple carries it to the foot of the causeway flight, where it waits (SP13).

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 482:

> - Points 7, 16, 17 and 20 have no ruling.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 485:

> - The landing wake: the outline's words hold. The wake crosses behind the boat, and the walker turns to see it. Picture `S01` shows it ahead and to the left. It is not a point for Brandon.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 488:

> None of the points left without a ruling is a layout point. For each, the builder takes a reading, logs it in `kit/PROGRESS.md` and tells the manager in a `FOR THE MANAGER:` line (`AGENTS.md`, The manager). The build does not wait.

## Framing checks

`kit/02-SUBJECT.md`, Framing checks, line 502:

> - Every unit's test view (`<unit>.test` in `views`) is the camera of its first scene picture as `world/layout.json` gives it: the same place, direction and field of view. For `escape` that is `S13`; `S14` is judged by its compare still. Two test views are not a picture's camera: `alligator.test` and `hands.test`, both told below. The `world` command fails if a view and the layout disagree.

`kit/02-SUBJECT.md`, Framing checks, line 508:

> - In a test view the place is in the state its picture shows, after what the walker did there (SP1). The walker's hands, the tools and the messages are not drawn in a still that sits beside a scene picture, since the pictures have none. They are drawn in the clips and in the `hands` unit.

## Its views

`config/showcase.json`, `views`, the views of the unit:

`views["landing.test"]`:

```json
{
  "unit": "landing",
  "camera": "world/layout.json, the camera of S01",
  "beside": "S01",
  "state": {
    "preset": "start",
    "tick": 600,
    "note": "The build's own reading, on the lead's note n2340 of Dec 4, 2026, 3:55 AM MT, point 2, which names these keys: the world made anew from the preset `start`, the one this view stood at before, at tick 600, with the config's seed and no inputs. Why 600: it is the first tick at which the boat lies at its rest (MEASURED by code: its middle at z 75.2 at tick 0, 69.2 at tick 300, 67.2 from tick 600 on), and its rest is where world/layout.json has the solid `Flat boat` (centre [3.1, -1.125, 67.2]), the place the camera of S01 was fitted to: the camera stands over the boat's deck. At tick 0 the boat lay 8 m behind that and the still held none of it (0 pixels of 921,600 at rough; 13,022 at tick 600). The things on the mooring post stand as S01 has them at this tick: with no inputs the walker has not acted, so the machete is in the post's top and the lantern on its hook (1,236 and 2,533 pixels), and the still's light is at the lantern on the hook. No later tick is taken: from tick 600 to tick 1800 the boat, the post's things and the animal stand at the same places (MEASURED by code). Said, not mended here: the big alligator of this head has ended its line by tick 300 and lies out of the frame at tick 600 (0 pixels; 151 at tick 0), so no tick of this state has both the boat at rest and the wake that S01 shows ahead and to the left (kit/02-SUBJECT.md, the landing wake); the animal's line is the creatures' folder's. To be checked beside its picture (S01). Added 4:10 AM MT."
  }
}
```

## Its keys

`config/showcase.json`, `units.landing.keys`: `S01`. `units.landing.pending`: []. `keysPending`: {}.

`keys.S01`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - SR1 01 Landing - 2720x1530.png",
  "now": "references/drafts/scene-round-1/Swamp Temple Expedition - SR1 01 Landing - 2720x1530.png",
  "sha256": "33ced7cddd514acf8f57525eb78e4fca2c5f3c9c5471753301e553cbded2a6d4",
  "shows": "The landing: the flat boat at the rotten dock, the mooring posts, the boardwalk leading off between giant trunks, fog",
  "units": [
    "landing"
  ]
}
```

## Its settled points

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 533:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP13 | The boat: the flood lifts it off its mooring and carries it to the causeway, where the walker reaches it. | The outline has the boat waiting at the causeway. How it gets there was the planner's call (Dec 1, 2026), and the manager's ruling of Dec 1, 2026, 11:18 PM MT, keeps it: the water running in toward the temple carries it to the foot of the causeway flight. |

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

`config/showcase.json`, `settled`, `SP6`:

```json
{
  "id": "SP6",
  "point": "The alligator is first seen far off, as in the picture, then glides past the broken end just below the walker. It is never fought. One on the way in; two in the escape, the big one and one more, the two pairs of eyes of S14.",
  "from": "the manager's ruling (Dec 1, 2026); follows the outline (area 2) and his words of Dec 1, 2026, 3:23 PM MT: \"a big alligator swimming by you\"; the count in the escape is the manager's ruling (Dec 2, 2026); rests on S02 and S14, keys of the final picture set (keysPendingWords)"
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

## Settled differences and rejected directions

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 567:

> - A picture that reads as a polished digital painting, a game render or concept art (Look Round 1 picture A as it was; Scene Round 1 pictures 09, 13 and 14, remade in Scene Rounds 2 and 3): even glow everywhere, a wall of heavy green light shafts, fireflies sprinkled evenly.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 568:

> - Dry, clean planks; vines as a few smooth green tubes with clean cuts; water as an empty black mirror with nothing on it and nothing under it (Look Round 1).

## The nine moments

`kit/01-BRIEF.md`, The nine moments, line 96:

| # | Moment (the outline's words) | Units | Pictures |
| --- | --- | --- | --- |
| 1 | The boat arrives through fog and a wake crosses behind it. | `landing`, `alligator` | `S01` |

## The parts register and fallback chain

`kit/03-METHOD.md`, The parts register and fallback chain, line 87:

| Part or group | Unit | Method section |
| --- | --- | --- |
| Small life: frogs, bats, the snake, fireflies, insects, the things under the water | the unit of its area | The creatures |

## Fog and sun shafts

`kit/03-METHOD.md`, Fog and sun shafts, line 191:

> - Planned, the canopy: the canopy is not in the layout. The builder builds it over areas 1 to 4 and places its gaps so that shafts fall where `LOOK` and `S02` show them. Of the outdoor areas only area 1 holds a sun-shaft point in the layout. For areas 2, 2a, 3 and 4 the builder places the gaps from the pictures and logs each in `kit/PROGRESS.md`.

## The creatures

`kit/03-METHOD.md`, The creatures, line 214:

> The spider (`T-E`) is fought in the hall of roots. The alligator (`T-F`) is a presence and is never fought (settled point SP6). Small life: fish, frogs, bats, the snake, fireflies, insects, and the things under the water of the crossing. What each does, how many hits it takes and what it never does: `creatures` and `kit/02-SUBJECT.md`, Creatures.

## 2. What sells the subject

`kit/04-LOOK.md`, 2. What sells the subject, line 31:

> 5. Nothing twice. Every plank, post, vine, root, trunk and carved head differs from its neighbour, and some are broken, fallen or half sunk. Gives it away: two heads with the same face and tilt; a row of matching planks; one trunk copied round the frame.

`kit/04-LOOK.md`, 2. What sells the subject, line 32:

> 6. Vines and roots that are wood. Woody stems with bark, hair roots and hanging moss, in many thicknesses, layered deep. A cut end is pale, fibrous and splintered, and chips lie where it fell. Gives it away: smooth green tubes; a clean flat cut; a root that could pass for a snake.

`kit/04-LOOK.md`, 2. What sells the subject, line 33:

> 7. Size. Buttressed trunks many times the walker's width, carved heads taller than the walker, a temple front under a tree bigger than the temple. Gives it away: a place that reads as a tabletop model; a door or a step sized for nobody.

## The frame interface

`kit/05-ARCHITECTURE.md`, The frame interface, line 170:

> - `fires`: no fire stands in this project but the lantern, and the `fires` lists of `world/layout.json` hold the sun-shaft points. So this view shows which sun shafts are on and how far each one's light reaches. Outside, only area 1 holds a point; the shafts of areas 2, 2a, 3 and 4 come from the gaps of the canopy the builder builds (`kit/03-METHOD.md`, Fog and sun shafts). Inside, areas 5, 7, 7a and 8 hold one each and area 6 holds three. The direction of the sun outside is the layout's top-level key `sun`.

## The approved images

`kit/06-ASSETS.md`, The approved images, line 13:

| File | Key | Target for |
| --- | --- | --- |
| `references/approved/Swamp Temple Expedition - R2 A2 - 2720x1530.png` | `LOOK` | `boardwalk`, the look-sample unit, and the look of every outside unit: the fog, the sun rays, the colour and the contrast. Not its alligator, vine stems or carved heads (settled point SP14; `kit/04-LOOK.md`, 1. The bar) |

## Machine checks

`kit/07-QUALITY-BAR.md`, Machine checks, line 53:

| Check | From | What it reads | What fails it |
| --- | --- | --- | --- |
| Places start in the state before the walker acts | Phase 2 on stand-ins, then for each unit as it lands | The state at the tick the walker first enters each area, from the route list of `npm run walk` (settled point SP1) | Any of these is not so at first entry: the machete is in the mooring post and the lantern on its hook, the vine curtain closes the boardwalk, the vines close the causeway and cover the door, the round door is shut, the roots cover the murals, the webs are whole, the idol is held in the roots; a picture's state that cannot be reached by doing what the route asks |

## Judged views

`kit/07-QUALITY-BAR.md`, Judged views, line 146:

| Unit | Views | Beside | The clip, along the performer's path |
| --- | --- | --- | --- |
| `landing` | `landing.test`, the camera of `S01` | `S01` | The boat nudges the dock; the walker steps off, pulls the machete out of the post and lifts the lantern off its hook |

## R9 · Alive (the creatures and the performer)

`kit/07-QUALITY-BAR.md`, R9 · Alive (the creatures and the performer), line 301:

> - The alligator, which is seen and never fought, and was not in the planning test: does its wake come before it; does it glide with body and tail working, or slide like a log; do its eyes shine only when the lantern is on them; does it go under without a pop. The small ones: do the fish turn together and scatter from the hand, each a little differently; does the snake pour off the statue; do frogs, bats, fireflies and insects each keep their own time.

## 8. In the world

`kit/12-SOUND.md`, 8. In the world, line 155:

| Bed | Where it plays (the list's words, with the units) |
|---|---|
| A01 Swamp at dusk | Frogs and insects in chorus, steady and wide, no single call standing out. Outside, all the way to the gate. Two takes joined into one long bed. Units: `landing`, `boardwalk`, `crossing`, `causeway`, `gate` |

`kit/12-SOUND.md`, 8. In the world, line 156:

| Bed | Where it plays (the list's words, with the units) |
|---|---|
| A02 Insect layer | Crickets and katydids, higher and closer. Outside, over A01. Units: `landing`, `boardwalk`, `crossing`, `causeway`, `gate` |

`kit/12-SOUND.md`, 8. In the world, line 157:

| Bed | Where it plays (the list's words, with the units) |
|---|---|
| A03 Canopy air | Light wind through leaves and hanging moss. Outside. Units: `landing`, `boardwalk`, `crossing`, `causeway`, `gate` |

`kit/12-SOUND.md`, 8. In the world, line 158:

| Bed | Where it plays (the list's words, with the units) |
|---|---|
| A04 Water on wood | Slow lapping against posts, planks and roots. Placed at the dock, the boardwalk and the causeway edge. Units: `landing`, `boardwalk`, `causeway` |

`kit/12-SOUND.md`, 8. In the world, line 160:

| Bed | Where it plays (the list's words, with the units) |
|---|---|
| A06 Boat hull | Water slapping under a flat wooden hull. Placed at the boat. Units: `landing`, and `escape` at the causeway, where the walker reaches it |

`kit/12-SOUND.md`, 8. In the world, line 180:

| Row | Surface | Where (the list's words) |
|---|---|---|
| F01 | Boat deck | A hollow knock and the hull rocking. Landing and ending. |

`kit/12-SOUND.md`, 8. In the world, line 181:

| Row | Surface | Where (the list's words) |
|---|---|---|
| F02 | Old planks | Steps on wet boards. Dock and boardwalk. |

## Part A · Six entries of `world/layout.json`

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 16:

> Rule 2. The step onto the boardwalk. Area 1, "The landing"; `path`, the third point (index 2, counted from 0), whose note began "Onto the boardwalk". New value: `p` is [3.28, -0.7, 60.4]. It was [3.0, -0.7, 60.4]. Its `note` reads "Onto the boardwalk at the left of the platform, between the leaning dock post and the centre far post."

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 18:

> - Before, the walker's body cut "Dock post, leaning, left": by 0.16 m on the leg to this point and by 0.10 m on the leg after it.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 19:

> - Now the leg to the point clears that post by 0.11 m. The leg after it clears "Dock post, centre far" by 0.11 m, the leaning post by 0.13 m and "Giant trunk beside the dock (left of the boardwalk)" by 0.23 m, where that was 0.06 m. The 0.10 m at the near mooring post is as it was: there the walker stops, pulls the machete and lifts the lantern.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 20:

> - 0.11 m is less than the aim. More is not to be had without moving a post, and no post moves: each stands where picture 01 has it.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 21:

> - `units.landing.build.noStop` in `config/showcase.json` names the leaning post because the path ran into it, as the note beside it says. The builder empties that list and mends its note in the build's next commit to `main`. With the list emptied the build's own tests pass (rule 8).

Not settled: the first sentence, that `units.landing.build.noStop` "names the leaning post", reads against `config/showcase.json` as it stands, where that list is empty and its note names this rule: the order of the line is carried out. No kit line says so.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 22:

> - The way in is 0.009 m shorter: 138.842 m, where it was 138.850 m. To one decimal that reads 138.8 where it read 138.9, so `walk.measured.wayInM` is 138.8 now. No other key of `walk.measured` changed, and no time: `wayInSeconds` 273, `escapeM` 72.6, `escapeSeconds` 95, `wholeSeconds` 368, `sideRoomM` 8.2, `wadedM` 36.2, `boatLegM` 36.2. The whole walk on foot stays 211.5 m.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 23:

> - Kit lines that say 138.9 m are read as 138.8 m and are not rewritten: `kit/01-BRIEF.md`, line 76; `kit/02-SUBJECT.md`, lines 22, 86 and 480; the line of Dec 2, 2026, 1:33 AM MT in `kit/PROGRESS.md`.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 25:

> Rule 3. The alligator's line on the way in. Area 1, "The landing"; the solid "Alligator (wake)"; `line`. New value: [[-4.0, -1.2, 55.0], [-9.0, -1.2, 48.0], [-7.0, -1.2, 42.8], [4.0, -1.2, 35.2], [4.4, -1.2, 28.5]]. It had six corners and has five; the first two are as they were. Its length is 34.26 m.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 27:

> - It clears "Snapped posts at the break" by 0.31 m, "Trunk, crossing right 1" by 0.67 m, "Near trunk right of the break" by 0.85 m, and every other trunk and post by more than 1 m.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 28:

> - The way: from where it lies at the first sight, away from the landing and round the left of the boardwalk; then across the axis at z 37.96, which is 2.04 m past the end of the deck (z 40.0); then down the right of the crossing to where it lies at the end. The pass is the stretch from the second corner to the fourth: 18.94 m, which is 8.6 s at 2.2 m/s, the build's own speed for it. From the second corner the animal is at the axis after 14.08 m, 6.4 s. When the pass starts against the walker's 8 s stop at the broken end is the builder's, as it was: the pass was 8.4 s before.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 29:

> - At the end it lies 3.83 m to the right of the walker's wading path and of his stop at [0.6, -2.2, 28.0].

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 30:

> - From the two cameras of the look sample, MEASURED with each camera's frame and the deck's last run as a plain slab: the frame of the camera of `S02` takes the line in from x -1.96 to its end, the crossing of the axis with it, and the deck hides none of that. The frame of the camera of `LOOK` takes it in from x -3.03 to its end, and the deck hides it between x -0.97 and x 0.53, where it crosses beyond the deck's end. The first three corners lie outside both frames. What trunks hide was not measured.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 31:

> - `kit/02-SUBJECT.md`, line 504, is read with this. From the camera of `S02` the line is no longer hidden under the planks, and it crosses the axis 2.04 m past the end of the deck, not half a metre. `alligator.test` stays the view that line makes it, and looks at the water where the line crosses. In line 503 the sentence "From neither camera is the alligator's line whole." still holds, for both. The rest of both lines stands, and the tick is still the builder's to pick.

## Part B · What the build found, ruled in words

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 88:

> Rule 13. The boat's top. The box of "Flat boat, waiting" is the hull, and its top (y -0.9) is the rim. The floor inside is at y -1.1, as path point 14 has it. The walker steps over the bow from the flight. How the walk takes that step is the builder's, as at the landing, where the bow is one step (`units.landing.build.stairs`).

## Part A · The entries of `world/layout.json` that change

`kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change, line 52:

> Rule 6. The landing's arrival. Area 1, "The landing".

`kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change, line 54:

> - `bounds.max` is [24, 16, 90] (was [24, 16, 72]).

`kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change, line 55:

> - "Swamp water, landing": `centre` [3.0, -1.21, 67.0], `size` [42, 0.02, 46] (was centre [3.0, -1.21, 58.0], size [42, 0.02, 28]).

`kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change, line 56:

> - "Bed under the landing": `centre` [3.0, -2.3, 67.0], `size` [42, 0.2, 46] (was centre [3.0, -2.3, 58.0], size [42, 0.2, 28]).

`kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change, line 57:

> - "Flat boat": new field `line_in` is [[3.1, -1.2, 75.2], [3.1, -1.2, 67.2]], an 8.0 m glide along -z slowing to nudge the dock (not more than about 10 to 12 s; dressing extends past z 90 to the fog's end). Its `note` is updated.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change, line 58:

> - The boat's clearance along `line_in`, MEASURED by the manager, by script, with the boat as its box (1.2 by 4.5 m): the least is +0.47 m from "Near mooring post (machete stuck in its top, iron hook with the lantern)" and +0.55 m from "Landing platform of the dock". Both are least at the rest. The rest did not move in this pass, so both figures at the rest are as they were before it.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change, line 59:

> - "Alligator (wake)": new field `line_before` is [[8.5, -1.2, 82.3], [-6.0, -1.2, 84.0]], a 14.6 m crossing behind the boat as it glides in, clear of every solid by more than 3 m (MEASURED). Its `note` is updated.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change, line 60:

> - The animal of the arrival crosses behind the boat on `line_before` and goes under at that line's end. Between there and its rest [-4.0, -1.35, 55.0], a distance of 29.1 m (MEASURED), it is under water and not drawn.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change, line 61:

> - It is afloat at its rest by the time the walker stands on the landing platform and first faces the boardwalk (area 1, `path`, index 1, "Step off onto the platform"). There the walker sees it again, ahead and left, as picture 01 shows. How it comes up is the builder's, logged.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change, line 62:

> - The rest is 12.2 m from the bow of the boat at its own rest (MEASURED). The entry's `note` read 15 m and now reads 12.2 m.

## Part B · Rules in words (no data changed)

`kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed), line 117:

> Rule 12. One flat boat, and the escape's other solids on the way in. Area 1, "The landing", the solid "Flat boat"; area 9, "The escape", its four solids.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed), line 119:

> - The finding, STATED by the build (the lead's mail of 2:16 PM MT, Dec 3, 2026): its part `escape.flat-boat-waiting` stands in both judged boardwalk stills (13,160 and 10,765 px), where `LOOK` and S02 show open water.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed), line 120:

> - Ruled, as in the manager's mail to the lead of 2:20 PM MT, Dec 3, 2026: there is one flat boat. The layout says so itself. The note of "Flat boat, waiting" begins: "The same boat as at the landing." The note of "Flat boat" ends: "At the end it waits at the foot of the causeway flight (area 9), about 43 m from here in a straight line. RULED: the flood lifts it off its mooring and the water running in toward the temple carries it there."

`kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed), line 121:

> - On the way in the boat lies at the landing, and "Flat boat, waiting" is not in the scene. The judged views of the way in show open water at the foot of the flight, as `LOOK` and S02 do.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed), line 122:

> - While the walker is inside the temple, at a moment when neither place can be seen, the boat leaves the landing and stands where "Flat boat, waiting" has it. From then the landing has no boat.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed), line 123:

> - Where a play starts past that moment (a set-back, a preset, a test of the escape from its start), the boat stands at the foot of the flight and the landing has none.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed), line 124:

> - The moment, and whether it is one thing moved or two things switched, are the builder's. The builder writes the trigger into `kit/PROGRESS.md`, under "Decisions made by the Builder". No number of the layout changes.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed), line 130:

> - MEASURED the same way: at the end of its line (z 56.8) the boat's box stands 7.13 m from the box of the landing's "Flat boat" at rest, and no point of the escape's path or of the boat's line comes nearer to that box than 8.33 m.

## The rules

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 36:

> Rule 3. The boat is not left on the water, and the water beside the boardwalk and the causeway is not walked. Names: `world/layout.json`, area 1, "The landing": the solids "Flat boat" and "Bed under the landing", and the `path`. Area 2, "The boardwalk": the solid "Bed under the boardwalk". Area 2a, "The crossing": its `note` and the solid "Bed under the crossing". Area 3, "The causeway": the solid "Bed beside the causeway". Area 9, "The escape": the `path`. Also rule 6 of addendum 009; `kit/02-SUBJECT.md`, line 328; `kit/05-ARCHITECTURE.md`, line 290; `kit/07-QUALITY-BAR.md`, line 54. In `config/showcase.json`: `messages.unreachable`, `units.landing.build`, `units.boardwalk.build` and `units.causeway.build`.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 38:

> - The landing's water is no floor of the walk. No walker stands in it, on the way in or in the escape.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 44:

> - "Bed under the landing", "Bed under the boardwalk" and "Bed beside the causeway" keep their kind in the layout. They are the bottom that is seen through the water. How the build keeps them off the walk is the builder's, with its note: `kinds` under the unit's `build` where that serves, and a key by the solid's name where it does not. At the causeway `kinds` does not serve: the paved way is a `floor` too. At the boardwalk it does not serve alone: the build reads the fall's floor off that unit's bed today (`fallsNote` under `units.crossing.build`). This file changes nothing of the fall (rule 2).

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 50:

> - The way off is over the bow onto the platform, once the boat lies at its rest (`path`, index 1; `stairs` under `units.landing.build`). No set-back and no words are added.

## Its area in `world/layout.json`

Copied from `world/layout.json` by the script so that the sheet can be read; the layout stays the source and wins (`kit/02-SUBJECT.md`, The route, line 47).

The area:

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
  "fog_end_m": 40,
  "water_level_y": -1.2,
  "bed_y": -2.2,
  "note": "Open to the sky. Fog distance ESTIMATED 40 m (inventory). Escape: the boat is no longer here (see area 9).",
  "unit": "landing",
  "floor_y": -0.7,
  "floor_note": "dock and boardwalk deck",
  "water_note": "Level on the way in."
}
```

`solids` (22):

```json
{"name": "Swamp water, landing", "kind": "water", "shape": "box", "centre": [3.0, -1.21, 67.0], "size": [42, 0.02, 46], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "One water level for the whole site on arrival: y -1.2."}
{"name": "Bed under the landing", "kind": "floor", "shape": "box", "centre": [3.0, -2.3, 67.0], "size": [42, 0.2, 46], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "Bottom under the path, 1.0 m below the surface (waist-deep, outline)."}
{"name": "Landing platform of the dock", "kind": "platform", "shape": "box", "centre": [4.15, -0.75, 62.4], "size": [2.5, 0.1, 4.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "4 long, 2.5 wide, deck 0.5 above the water (inventory). Set square to the frame (CHOSEN); picture 01 sees it at an angle."}
{"name": "Boardwalk, first run from the platform", "kind": "platform", "shape": "box", "centre": [2.95, -0.75, 57.2], "size": [1.2, 0.1, 6.4], "turn_y_deg": 0.8951737102110754, "moves": false, "basis": "ESTIMATED", "note": "1.2 wide (inventory). Leaves the far left of the platform. The inventory has 12 m in frame; the first 6.4 m is in this area, the rest in area 2."}
{"name": "Flat boat", "kind": "prop", "shape": "box", "centre": [3.1, -1.125, 67.2], "size": [1.2, 0.45, 4.5], "turn_y_deg": 0, "moves": true, "basis": "CHOSEN", "note": "Rest: bow against the near corner of the platform. 1.2 wide (ESTIMATED), 4.5 long (CHOSEN: only the front 1.5 m is pictured). Travel (field \"line_in\", seventh pass): glides in 8.0 m along -z, slowing to nudge the dock (not more than about 10 to 12 s; dressing extends past z 90 to the fog's end). At the end it waits at the foot of the causeway flight (area 9), about 43 m from here in a straight line. RULED: the flood lifts it off its mooring and the water running in toward the temple carries it there.", "line_in": [[3.1, -1.2, 75.2], [3.1, -1.2, 67.2]]}
{"name": "Alligator (wake)", "kind": "prop", "shape": "box", "centre": [-4.0, -1.35, 55.0], "size": [0.9, 0.4, 3.8], "turn_y_deg": 40, "moves": true, "basis": "ESTIMATED", "note": "Arrival wake (field \"line_before\", seventh pass): crosses the water behind the boat as it glides in (14.6 m, clear of every solid), then goes under and is seen again at its rest 12.2 m from the bow, ahead and left (picture 01). 3.8 long is CHOSEN from the inventory 3.5 to 4. Line through the water (field \"line\"), re-laid in the sixth pass clear of every trunk and post: away from the landing, round the left of the boardwalk, across the axis 2.0 m past the broken end, then down the right of the crossing, where it lies 3.8 m to the right of the walker's wading path. About 34 m in all.", "line": [[-4.0, -1.2, 55.0], [-9.0, -1.2, 48.0], [-7.0, -1.2, 42.8], [4.0, -1.2, 35.2], [4.4, -1.2, 28.5]], "line_before": [[8.5, -1.2, 82.3], [-6.0, -1.2, 84.0]]}
{"name": "Sunken plank beside the dock", "kind": "prop", "shape": "box", "centre": [1.6, -1.9, 63.2], "size": [0.25, 0.05, 1.5], "turn_y_deg": 50, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Pale roots under the surface beside the dock", "kind": "root", "shape": "box", "centre": [1.4, -1.95, 62.4], "size": [3.0, 0.3, 2.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Not on the path."}
{"name": "Near mooring post (machete stuck in its top, iron hook with the lantern)", "kind": "pillar", "shape": "box", "centre": [3.79, -0.95, 64.38], "size": [0.2, 2.5, 0.2], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "0.2 thick (ESTIMATED). Top 1.0 above the deck (CHOSEN, low end of 1.0 to 1.5). Position read from picture 01."}
{"name": "Dock post, far right", "kind": "pillar", "shape": "box", "centre": [5.89, -0.95, 62.73], "size": [0.2, 2.5, 0.2], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "0.2 thick (ESTIMATED). Top 1.0 above the deck (CHOSEN, low end of 1.0 to 1.5). Position read from picture 01. Placed from picture 01 by its solved camera, so it is not a check on that camera."}
{"name": "Dock post, leaning, left", "kind": "pillar", "shape": "box", "centre": [2.87, -0.95, 60.6], "size": [0.2, 2.5, 0.2], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "0.2 thick (ESTIMATED). Top 1.0 above the deck (CHOSEN, low end of 1.0 to 1.5). Position read from picture 01."}
{"name": "Dock post, far left", "kind": "pillar", "shape": "box", "centre": [1.8, -0.95, 59.5], "size": [0.2, 2.5, 0.2], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "0.2 thick (ESTIMATED). Top 1.0 above the deck (CHOSEN, low end of 1.0 to 1.5). Position read from picture 01."}
{"name": "Dock post, centre far", "kind": "pillar", "shape": "box", "centre": [3.59, -0.95, 58.6], "size": [0.2, 2.5, 0.2], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "0.2 thick (ESTIMATED). Top 1.0 above the deck (CHOSEN, low end of 1.0 to 1.5). Position read from picture 01."}
{"name": "Dock post, right far", "kind": "pillar", "shape": "box", "centre": [4.52, -0.95, 60.2], "size": [0.2, 2.5, 0.2], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "0.2 thick (ESTIMATED). Top 1.0 above the deck (CHOSEN, low end of 1.0 to 1.5). Position read from picture 01."}
{"name": "Boardwalk post", "kind": "pillar", "shape": "box", "centre": [2.2, -0.95, 56.0], "size": [0.2, 2.5, 0.2], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "0.2 thick (ESTIMATED). Top 1.0 above the deck (CHOSEN, low end of 1.0 to 1.5). Position read from picture 01."}
{"name": "Giant trunk beside the dock (left of the boardwalk)", "kind": "tree", "shape": "cylinder", "centre": [1.2, 6.9, 58.0], "size": [3.0, 18.2, 3.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Read from picture 01. Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
{"name": "Trunk, left", "kind": "tree", "shape": "cylinder", "centre": [-2.85, 6.9, 51.0], "size": [2.5, 18.2, 2.5], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Read from picture 01. Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
{"name": "Trunk, right of the boardwalk", "kind": "tree", "shape": "cylinder", "centre": [5.2, 6.9, 55.5], "size": [2.2, 18.2, 2.2], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Read from picture 01. Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
{"name": "Trunk, far right", "kind": "tree", "shape": "cylinder", "centre": [13.6, 6.9, 48.3], "size": [2.5, 18.2, 2.5], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Read from picture 01. Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
{"name": "Trunk, right near", "kind": "tree", "shape": "cylinder", "centre": [9.0, 6.9, 61.0], "size": [2.8, 18.2, 2.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Read from picture 01 (right edge of frame). Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
{"name": "Trunk, far left", "kind": "tree", "shape": "cylinder", "centre": [-11.0, 6.9, 50.0], "size": [2.4, 18.2, 2.4], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Read loosely from picture 01; in the fog. Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
{"name": "Trunk, left far", "kind": "tree", "shape": "cylinder", "centre": [-8.0, 6.9, 58.0], "size": [2.2, 18.2, 2.2], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Read loosely from picture 01; in the fog. Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
```

`openings` (1):

```json
{"name": "Boardwalk on toward the break", "centre": [2.9, -0.7, 54.0], "width": 1.2, "height": 0, "leads_to": "2", "basis": "CHOSEN"}
```

`doors` (1):

```json
{"name": "Boardwalk on toward the break", "p": [2.9, -0.7, 54.0], "width": 1.2, "height": 0, "from_unit": "landing", "to_unit": "boardwalk"}
```

`path` (4):

```json
{"p": [3.1, -1.1, 66.0], "stop_s": 0, "note": "In the boat (floor about 0.1 above the water)."}
{"p": [3.4, -0.7, 64.2], "stop_s": 6, "note": "Step off onto the platform. Pull the machete out of the mooring post (3 s). Lift the lantern off its hook (3 s)."}
{"p": [3.28, -0.7, 60.4], "stop_s": 0, "note": "Onto the boardwalk at the left of the platform, between the leaning dock post and the centre far post."}
{"p": [2.9, -0.7, 54.0], "stop_s": 0, "note": "Along the first run."}
```

`fires` (1):

```json
{"name": "Low sun through the fog between the trunks", "p": [12.0, 9.0, 40.0], "state": "sun shaft", "note": "Outdoor shafts come from the one site sun (see \"sun\"). Point is where the brightest fan starts in picture 01, ESTIMATED."}
```

`cameras` (1):

```json
{"picture": "references/drafts/scene-round-1/Swamp Temple Expedition - SR1 01 Landing - 2720x1530.png", "scene": "01 The landing", "picture_size": [2720, 1530], "p": [2.575, 0.488, 67.611], "look_at": [2.951, -0.291, 62.686], "vfov_deg": 39.72, "fit": "MEASURED over 10 points: mean 24 px (0.9 percent of width), worst 58 px (2.1 percent) at leaning post at the deck. Passes. Placed from this picture, not a check on it: far right post top.", "fit_numbers": {"points": 10, "mean_px": 23.5, "worst_px": 57.6, "mean_pct": 0.87, "worst_pct": 2.12, "passes": true}}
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

Read each from its file; nothing of them is copied here. The headings were found by a script, by the unit's name, its pictures and its things.

- `kit/00-README.md`, Vocabulary.
- `kit/01-BRIEF.md`, Rules for the opening; The nine moments.
- `kit/02-SUBJECT.md`, 02 · The subject; The world and subject; The route; Mechanisms; Things the walker holds or picks up; What the walker can do; The pick-up messages; The page; Moving and hands; Pieces; Settled differences and rejected directions.
- `kit/03-METHOD.md`, The parts register and fallback chain; The places; Words in the world.
- `kit/04-LOOK.md`, 1. The bar.
- `kit/05-ARCHITECTURE.md`, Folders; The state.
- `kit/06-ASSETS.md`, The scene pictures and the thing pictures.
- `kit/07-QUALITY-BAR.md`, The standard; Machine checks; Judged views; Until the sets exist.
- `kit/08-BUILD-ORDER.md`, Phase 2 · Engine and blockout; Phase 3 · The look sample (quality team); Phase 4 · The remaining units.
- `kit/09-QA-GAUNTLET.md`, The product.
- `kit/10-KICKOFF.md`, The three review stops.
- `kit/12-SOUND.md`, 8. In the world.
- `AGENTS.md`, What you are making.
- `kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`; Part B · What the build found, ruled in words.
- `kit/addenda/009-the-layouts-seventh-pass.md`, Addendum 009 · The layout's seventh pass; Part A · The entries of `world/layout.json` that change; Part B · Rules in words (no data changed); What it changes.
- `kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules.
- `kit/addenda/README.md`, Addenda.
