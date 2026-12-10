# The sheet of the unit `gate`

This sheet gathers what the kit says of this one unit, each line with its file and heading. It adds nothing: where the sheet and a kit file differ, the kit file is the plan (`kit/05-ARCHITECTURE.md`, Folders; `AGENTS.md`, Memory). It is made again after any addendum that names the unit, and read at the start of every task on the unit and after a compaction (`kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units). Each line was copied from its file by its number, by a script; a quoted line is the kit's own, word for word. A line is copied where it is the row of the unit's area (area 4) in a table of `kit/02-SUBJECT.md`, where it names the unit, its pictures (`S05`, `T-J`, `T-C`), the round door, its socket, the forecourt or the temple front by name, or where it is a rule for every unit; a row of another area that names the unit is not copied and is listed at the end.

Gathered for the unit's owner (`kit/PROGRESS.md`: `src/scenes/` from the landing to the gate, `scenes_near_builder`) by `hero_second_builder`, Dec 9, 2026, 2:30 PM MT. The gathering changes no ownership and no folder.

The unit's owner has not read this sheet (the lead's ruling of Dec 9, 2026, 3:56 PM MT).

A second reader has read the copied lines of this sheet (`reading-n3615.md` on `agent/hands-report`, commit `cd9a4c78d`). By the lead's ruling of Dec 9, 2026, 7:18 PM MT, a copied line that the reading found not to hold for the unit is taken out, and a row that begins "Not settled:" stands under a copied line and names what reads against it; such a row is no line of the kit and settles nothing. Taken out of this sheet: `kit/02-SUBJECT.md`, line 240.

## The unit in the config

`config/showcase.json`, `units.gate` (without `build`, the build's own numbers):

```json
{
  "name": "The gate",
  "area": "4",
  "lookSample": false,
  "what": "the forecourt and the temple front under its giant tree, the round stone door, its socket, and the stone disc that turns it",
  "keys": [
    "S05",
    "T-J",
    "T-C"
  ],
  "pending": []
}
```

## The route

`kit/02-SUBJECT.md`, The route, line 47:

> Sizes in the tables are the World Inventory's ESTIMATED ones. `world/layout.json` is ruled and final, and it wins over any size in this file (SP4). Where a number is copied from it, the text says "from `world/layout.json`". It is copied so that this file can be read; the layout stays the source.

`kit/02-SUBJECT.md`, The route, line 54:

> - A picture shows a place at one moment. Where the walker does something first (cuts, brushes, lights, pries, pulls), the place starts in the state before it, and the picture shows the state after it (SP1).

`kit/02-SUBJECT.md`, The route, line 64:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 4 | The gate | 02, 03, 04, 05, 13 | ESTIMATED 4 m deep (paved forecourt in frame), 11 m wide (temple front at its base), 5.5 m high (to the top blocks); the tree rises above that. Settled (SP4), from `world/layout.json`: the forecourt is 3.4 m deep and 11 m wide, and the door is 2.6 m across. | A paved forecourt before a stepped temple front that a giant tree has grown over, with a round stone door in a square recess. Door ESTIMATED 2.4 to 2.7 m across, socket with four keyways. Leafy vines, hanging roots, ferns, ripple-ring reliefs. | Vines on the door are hacked off and fall. Disc is fitted and turned; how far: not settled. Door rolls aside; direction and resting place: not settled. In the escape it rolls shut, leaving a gap ESTIMATED 0.5 m. A thin trickle always runs. Settled (SP7): the vines close the gate until they are cut. Settled (SP3): the socket's inner seat is made to fit the disc. | Hack the vines off the door. Fit the stone disc and turn it with both hands. The door rolls aside. |

`kit/02-SUBJECT.md`, The route, line 72:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: area 2, "What moves or changes" (SP6); area 3, "What moves or changes" (SP7); area 4, "What moves or changes" (SP7, SP3); area 6, "What it is and how it looks" (SP8); area 7a, "What it is and how it looks" (SP10); area 9, "What moves or changes" (SP12, SP13, SP16); area 2a, "Space" (SP5, SP4); area 3, "Space" (SP4); area 4, "Space" (SP4); area 5, "Space" (SP4); area 6, "Space" (SP4); area 7, "Space" (SP15, SP4); area 7, "What the walker does" (SP15); area 7a, "Space" (SP4); area 8, "Space" (SP4); area 9, "Space" (SP4); area 1, "Space" (SP4); area 2, "Space" (SP4). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: area 5, "What moves or changes"; area 6, "What moves or changes"; area 9, "What moves or changes"; area 2a, "What moves or changes". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): area 5, "What moves or changes"; area 2a, "What moves or changes". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, The route, line 80:

> - Areas 4 to 8: the temple inside is one straight line. The tree on the temple roof and the tree of the heart are one tree, with two trunks.

## Mechanisms

`kit/02-SUBJECT.md`, Mechanisms, line 97:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Vines that are cut | 2, 3, 4 | Machete swings. | Cut through with machete swings; cut pieces fall and float. Settled (SP7): the vines close the causeway and the gate until they are cut. | Vine curtain across the boardwalk (not pictured); thick vines closing the causeway; leafy vines on the door | 04, 05 |

`kit/02-SUBJECT.md`, Mechanisms, line 98:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Stone disc, socket and round door | 2a, 4, 9 | Fitting and turning the disc opens it; taking the idol closes it. | The disc is found in the shallows, carried, fitted into the socket and turned with both hands; the door rolls aside. In the escape the door rolls shut and the walker gets through the gap. Which way it rolls: not settled. | Stone disc (centre boss, ripple rings, four pits; four STATED as locked); door socket, round hole with four square keyways, ESTIMATED 0.85 m across; round door ESTIMATED 2.4 to 2.7 m across, 0.3 m thick; door frame; slot the door rolls into (not pictured). Settled (SP3): the disc is sized to be carried in two hands, as its thing sheet shows it. The socket's inner seat is made to fit the disc; the pictures' larger estimate is the carved surround. | 05, 13; thing C |

`kit/02-SUBJECT.md`, Mechanisms, line 110:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: row Vines that are cut, "What happens" (SP7); row Stone disc, socket and round door, "Parts" (SP3); row Root curtains over the murals, "What happens" (SP8); row Flash and set-back, "Trigger" (SP2); row Spiked logs on ropes, "What happens" (SP16); row Ring heads and the far door, "What happens" (SP15); row Flash and set-back, "Areas" (SP2). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: row Flash and set-back, "What happens"; row Collapse, sinking and the wave, "What happens"; row Spiked logs on ropes, "Trigger"; row Spiked logs on ropes, "What happens". Every other cell is the World Inventory's.

## Creatures

`kit/02-SUBJECT.md`, Creatures, line 132:

> Two creatures are units of their own, the big alligator (`alligator`) and the giant spider (`spider`). What each does, the hits it takes to fall and what it never does are in `creatures`. The alligator is a presence: it is seen, and it never touches the walker. There is one on the way in, the big one. In the escape there are two, the big one and one more, the two pairs of eyes of `S14`: they scatter from the wave in the water of the crossing as the boat passes (cue C05). The 3 or 4 dark shapes in the wave are logs and wreckage, not animals. The small life (the snake, the fish, frogs, fireflies, bats, insects, snails, the wading bird) belongs to the unit of the area it lives in. How a creature is made to move like an animal: `kit/03-METHOD.md`, The creatures.

## Things the walker holds or picks up

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 147:

| Thing | Where it is found | Picture | What it is for |
|---|---|---|---|
| Stone disc | Area 2a: in the shallows by the causeway steps (outline). No scene picture shows it. | Thing C | Carried from the crossing to the gate, fitted into the socket of the round door (four lugs into four keyways) and turned with both hands; the door rolls aside. Its size against the socket: not settled. Settled (SP3): the disc is sized to be carried in two hands, as its thing sheet shows it, and the socket's inner seat is made to fit it. Ruled (the manager's call, Dec 2, 2026): the disc is carried in two hands from the crossing to the gate. The machete is needed twice on the way: at the thick vines on the causeway and at the vines on the door. The walker sets the disc down within reach, on the stone, while the machete works, and picks it up again. |

## Light by area

`kit/02-SUBJECT.md`, Light by area, line 167:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 4 | Low sun from the right: warm orange, soft shafts at the far right between the trunks, raking light across the door and the right jamb. | Fog glow, grey-gold, the fill light. | The walker does not change it. Left dark: the socket, the corners of the recess, the left tiers under the roots. |

`kit/02-SUBJECT.md`, Light by area, line 186:

> The light of the escape is ruled (the manager's call, Dec 2, 2026). Inside, in areas 8 to 5, it is the last daylight through the roof holes, as `S13` shows it, paler than on the way in; its group is `openings`. From the round door out it is dusk (`dusk`). The round door is at the gate, so the glare at the edge of the closing door is seen from the log run and not in the hall.

`kit/02-SUBJECT.md`, Light by area, line 188:

> A room is never lit by a light that comes from nothing. Every pool of light in the tables has its thing: the sun, a hole in the roof that lets its light in, or the walker's lantern. No fire stands anywhere in this world but the lantern. How the light is made: `kit/03-METHOD.md`, Light and the carried light. The `light` diagnostic view shows it. In this project the `fires` diagnostic view shows which sun shafts are on: `fires` in `world/layout.json` holds the sun shafts, since no fire stands here (`kit/04-LOOK.md`, 9. Diagnostic views).

## Air and surface effects by area

`kit/02-SUBJECT.md`, Air and surface effects by area, line 198:

| Area id | Effects |
|---|---|
| 4 | Fog behind the temple, trunks flat shapes; fallen leaves and puddles on the forecourt; moss, green on the door's lower half, and pale lichen on the right jamb. |

## Materials

`kit/02-SUBJECT.md`, Materials, line 210:

> - Stone (10): Wet wall block stone; Ripple-ring carved stone; Causeway paving; Mossy kerb stone; Causeway head stone, pitted with lichen; Wall-head stone, wet with green streaks; Round door stone; Stone disc; Sunken mossy stone; Idol stone, mottled green

`kit/02-SUBJECT.md`, Materials, line 211:

> - Wood, bark and roots (8): Swamp trunk bark; Dock and boardwalk wood; Boat wood; Spiked log: bark, cut end and spikes; Pale root bark of the temple tree; Hanging root curtain; Bark of the heart tree; Cracked grey root bark

`kit/02-SUBJECT.md`, Materials, line 212:

> - Plants and fungus (5): Duckweed; Hanging moss; Leafy door vines; Bracket fungus; Fern

`kit/02-SUBJECT.md`, Materials, line 220:

> The picture and the crop that show each material best are in `world/inventory.json`.

## What the walker can do

`kit/02-SUBJECT.md`, What the walker can do, line 229:

| What the walker does | With | What answers |
| --- | --- | --- |
| Cuts vines, hanging roots, webs, reeds and the log ropes | The machete, swung | Cut pieces fall, and float where there is water. A cut rope drops its log |

`kit/02-SUBJECT.md`, What the walker can do, line 234:

| What the walker does | With | What answers |
| --- | --- | --- |
| Finds, carries, fits and turns the stone disc | Both hands | The round door rolls aside |

`kit/02-SUBJECT.md`, What the walker can do, line 244:

> - Both hands are needed for a few things only. For those, each tool has a place to ride (`hands`): the lantern on the belt hook, where it keeps lighting, and the machete in the sheath on the hip. Turning the stone disc is one such moment. The stone disc is carried in two hands from the crossing to the gate, and the machete is needed twice on the way: at the thick vines on the causeway and at the vines on the door. The walker sets the disc down within reach, on the stone, while the machete works, and picks it up again. The performer does it this way in the film (the manager's call, Dec 2, 2026).

## The units

`kit/02-SUBJECT.md`, The units, line 390:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `gate` | The gate | 4 | Phase 4 | The forecourt, the temple front under its tree, the round door, its socket and the disc in it | `S05`, `T-J`, `T-C` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 402:

> - The fixed stills and the clip of every unit: `kit/07-QUALITY-BAR.md`, Judged views. Every unit has a test view, `<unit>.test` in `views`. The look-sample unit also has `boardwalk.look`, at the camera of `LOOK`, beside `LOOK`. The units `roots`, `spider` and `escape` also have a walker's still each (`roots.walker`, `spider.walker`, `escape.walker`); Framing checks tells why.

## Views no picture shows

`kit/02-SUBJECT.md`, Views no picture shows, line 420:

| Area id | Views missing |
|---|---|
| 3, 4 | 10: one view of the causeway meeting the temple forecourt that settles the causeway's length and step count |

`kit/02-SUBJECT.md`, Views no picture shows, line 421:

| Area id | Views missing |
|---|---|
| 4 | 11: the door with the vines cut away, the disc sitting in the socket, the door rolled aside and the slot it rolls into |

`kit/02-SUBJECT.md`, Views no picture shows, line 422:

| Area id | Views missing |
|---|---|
| 4, 5 | 12: the view through the open door into the log run, and the door seen from inside the log run |

`kit/02-SUBJECT.md`, Views no picture shows, line 437:

| Area id | Views missing |
|---|---|
| 4, 5, 6, 7, 7a, 8 | 31: the whole temple from above or in plan: how the log run, the hall, the flooded room, the side room and the heart sit behind the temple front |

`kit/02-SUBJECT.md`, Views no picture shows, line 439:

> Before it builds one of these views, the builder makes a working picture for it, in the look of the keys, and logs it (`kit/06-ASSETS.md`, Generated and working pictures). A working picture guides the build. It is never a critic target and never shown to Brandon as approved.

## Points the pictures do not settle

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 446:

> 4. Which way the round door rolls and where it goes when open.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 447:

> 5. Where the round door sits: the outline order is gate, log run, hall; scene 13 shows the door at the end of the hall of roots.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 457:

> 15. How the inside fits the outside: the temple front reads ESTIMATED 11 m wide and 5.5 m high; inside are a corridor ESTIMATED 15 m, a hall of 15 m or more, two rooms and an open-sky chamber ESTIMATED 10 m across; no outside picture shows the temple's back or that chamber.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 470:

> - Point 4: the round door rolls to the walker's right going in (`world/layout.json`).

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 471:

> - Point 5: the round door is at the gate, and the temple inside is one straight line. Picture `S13` stands for the look of the collapse, not for where the door is (the Final Picture Set's note on picture 13). The picture shows the door at the end of the hall; the door is at the gate, behind that camera, and the glare of the closing door is seen from the log run (`world/layout.json`).

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 478:

> - Point 15: the temple inside is one straight line. The rest is as `world/layout.json` gives it.

## Framing checks

`kit/02-SUBJECT.md`, Framing checks, line 502:

> - Every unit's test view (`<unit>.test` in `views`) is the camera of its first scene picture as `world/layout.json` gives it: the same place, direction and field of view. For `escape` that is `S13`; `S14` is judged by its compare still. Two test views are not a picture's camera: `alligator.test` and `hands.test`, both told below. The `world` command fails if a view and the layout disagree.

`kit/02-SUBJECT.md`, Framing checks, line 508:

> - In a test view the place is in the state its picture shows, after what the walker did there (SP1). The walker's hands, the tools and the messages are not drawn in a still that sits beside a scene picture, since the pictures have none. They are drawn in the clips and in the `hands` unit.

## Its views

`config/showcase.json`, `views`, the views of the unit:

`views["gate.test"]`:

```json
{
  "unit": "gate",
  "camera": "world/layout.json, the camera of S05",
  "beside": "S05",
  "state": {
    "preset": "gate",
    "tick": 0,
    "note": "The build's own reading (the lead's note n2205 of Dec 4, 2026, 1:08 AM MT, points 1 and 2): the unit as the walker first comes to it, the world made anew from the preset `gate` at tick 0, with the config's seed and no inputs. To be checked beside its picture (S05). Added Dec 4, 2026, 1:13 AM MT."
  }
}
```

## Its keys

`config/showcase.json`, `units.gate.keys`: `S05`, `T-J`, `T-C`. `units.gate.pending`: []. `keysPending`: {}.

`keys.S05`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - SR1 05 Gate - 2720x1530.png",
  "now": "references/drafts/scene-round-1/Swamp Temple Expedition - SR1 05 Gate - 2720x1530.png",
  "sha256": "fb13cad9a239068d0661c6fe594372239766e899c7319285228414674c10078d",
  "shows": "The gate: the temple front under its giant tree and the round stone door with its socket",
  "units": [
    "gate"
  ]
}
```

`keys.T-J`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - DS T1 - 2720x1530.png",
  "now": "references/drafts/design-studies/Swamp Temple Expedition - DS T1 - 2720x1530.png",
  "sha256": "16aeba00042d1ffe8e1565a130c73f7a0131170ce69cf2b29e4fa02fbc108067",
  "shows": "The temple front: the temple front",
  "units": [
    "gate"
  ]
}
```

`keys.T-C`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - DS K1 - 2720x1530.png",
  "now": "references/drafts/design-studies/Swamp Temple Expedition - DS K1 - 2720x1530.png",
  "sha256": "da637c0d603dec463ebe88b7148472a46e47e549614eca961a8dfe52f829f157",
  "shows": "The stone disc for the gate: the carved stone disc that fits the socket of the round door",
  "units": [
    "gate"
  ]
}
```

## Its settled points

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 523:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP3 | A carried disc is sized to be carried in two hands, as its thing sheet shows it. The socket's inner seat is made to fit the disc; the pictures' larger estimate is the carved surround. | The thing sheet `T-C`, and the outline: the disc is carried, fitted and turned with both hands. Both projects. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 527:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP7 | The vines close the causeway and the gate until they are cut. | His words of Dec 1, 2026, 2:58 PM MT: "cut vines out the way with your machete". The pictures show them cut or out of frame. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 529:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP9 | The journal's drawing of the door is drawn to match the real gate: one round door. | The gate as built has one round door, and the journal must agree with it. |

`config/showcase.json`, `settled`, `SP1`:

```json
{
  "id": "SP1",
  "point": "Pictures show a place at one moment. Where the outline has the walker do something first (cut, brush, light, pry, pull), the place starts in the state before it, and the picture shows the state after it.",
  "from": "the manager's ruling (Dec 1, 2026); follows the outline"
}
```

`config/showcase.json`, `settled`, `SP3`:

```json
{
  "id": "SP3",
  "point": "A carried disc is sized to be carried in two hands, as its thing sheet shows it. The socket's inner seat is made to fit the disc; the pictures' larger estimate is the carved surround.",
  "from": "the manager's ruling (Dec 1, 2026); rests on T-C, a key of the final picture set (keysPendingWords)"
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

`config/showcase.json`, `settled`, `SP7`:

```json
{
  "id": "SP7",
  "point": "The vines close the causeway and the gate until they are cut. The pictures show them cut or out of frame.",
  "from": "the manager's ruling (Dec 1, 2026); follows the outline (areas 3 and 4) and his words of Dec 1, 2026, 2:58 PM MT: \"cut vines out the way with your machete\"; rests on S04 and S05, keys of the final picture set (keysPendingWords)"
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

## Settled differences and rejected directions

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 548:

> Differences the layout leaves against the pictures. On each, the picture is a target for the look and not for the thing named. `world/layout.json` lists all nine under `differences`, and it wins over this list:

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 553:

> - `S13`: the height of the camera, and where the round door is. The picture shows the round door at the end of the hall. The door is at the gate, behind this camera, and the glare of the closing door is seen from the log run.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 570:

> - A temple that copies a real monument, and carved heads that are copies of each other (Look Round 1).

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 574:

> - In the collapse: white or blue water, clean cube blocks, blocks that hang still, a slit through the middle of the round door (Scene Round 1 picture 13, remade). The flood water is brown swamp water carrying mud and leaves.

`kit/06-ASSETS.md`, Settled differences, line 85:

> - `S13`: not a target for the camera height or for where the round door is. It has the camera of `S07`. The picture shows the round door at the end of the hall; the door is at the gate, behind this camera, and the glare of the closing door is seen from the log run.

`world/layout.json`, `differences`:

> 13 (weak pass): look target only for the camera height and for where the round door is. The solve puts it 0.3 m over the floor with a wide lens; held at eye height it does not pass. Same camera as 07. The picture shows the round door at the end of the hall; the door is at the gate, behind this camera, and the glare of the closing door is seen from the log run.

## The nine moments

`kit/01-BRIEF.md`, The nine moments, line 99:

| # | Moment (the outline's words) | Units | Pictures |
| --- | --- | --- | --- |
| 4 | The stone door rolls aside. | `gate` | `S05`, `T-C`, `T-J` |

## The parts register and fallback chain

`kit/03-METHOD.md`, The parts register and fallback chain, line 80:

| Part or group | Unit | Method section |
| --- | --- | --- |
| The causeway heads, the temple front and round door, the ring heads, the stone disc, the idol | `causeway`, `gate`, `flooded`, `heart` | Hero things |

`kit/03-METHOD.md`, The parts register and fallback chain, line 84:

| Part or group | Unit | Method section |
| --- | --- | --- |
| Vines, root curtains, webs, the spiked logs and their ropes, the door and socket, the rings | `causeway`, `gate`, `logrun`, `roots`, `flooded` | The hands and the tools; Determinism and simulation caching |

`kit/03-METHOD.md`, The parts register and fallback chain, line 87:

| Part or group | Unit | Method section |
| --- | --- | --- |
| Small life: frogs, bats, the snake, fireflies, insects, the things under the water | the unit of its area | The creatures |

Not settled: no row of the Creatures table (`kit/02-SUBJECT.md`, lines 120 to 126) places small life in area 4; only the insects could come there, "round the lantern (outline)" (line 125). Whether that makes a part of this unit, no kit line says.

## Hero things

`kit/03-METHOD.md`, Hero things, line 153:

> The things the eye rests on: the causeway heads (`T-G`, `T-H`), the temple front and its round door (`T-J`), the ring heads (`T-I`), the stone disc (`T-C`) and the idol (`T-D`). The creatures have their own section.

## Fog and sun shafts

`kit/03-METHOD.md`, Fog and sun shafts, line 191:

> - Planned, the canopy: the canopy is not in the layout. The builder builds it over areas 1 to 4 and places its gaps so that shafts fall where `LOOK` and `S02` show them. Of the outdoor areas only area 1 holds a sun-shaft point in the layout. For areas 2, 2a, 3 and 4 the builder places the gaps from the pictures and logs each in `kit/PROGRESS.md`.

## The creatures

`kit/03-METHOD.md`, The creatures, line 214:

> The spider (`T-E`) is fought in the hall of roots. The alligator (`T-F`) is a presence and is never fought (settled point SP6). Small life: fish, frogs, bats, the snake, fireflies, insects, and the things under the water of the crossing. What each does, how many hits it takes and what it never does: `creatures` and `kit/02-SUBJECT.md`, Creatures.

Not settled: the spider is of area 6 (`kit/02-SUBJECT.md`, line 119) and the alligator of areas 1, 2, 2a and 9 (line 118); and no row of the Creatures table (`kit/02-SUBJECT.md`, lines 120 to 126) places small life in area 4; only the insects could come there, "round the lantern (outline)" (line 125). Whether that makes a part of this unit, no kit line says.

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

`kit/07-QUALITY-BAR.md`, Judged views, line 150:

| Unit | Views | Beside | The clip, along the performer's path |
| --- | --- | --- | --- |
| `gate` | `gate.test`, the camera of `S05` | `S05`; `T-J`, `T-C` | The vines hacked off the door, the disc fitted and turned with both hands, the door rolling aside |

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

`kit/12-SOUND.md`, 8. In the world, line 188:

| Row | Surface | Where (the list's words) |
|---|---|---|
| F09 | Wet stone | Causeway and temple floors. |

## Part C · The cue list of Swamp Temple Expedition, and three readings

`kit/addenda/006-a-status-and-its-turn-cue-list.md`, Part C · The cue list of Swamp Temple Expedition, and three readings, line 54:

> - The walker's body in the last gap of the round door: F14, with no cue of its own.

## Part B · What the build found, ruled in words

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 81:

> Rule 11. The round door and the gap. Both stand.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 83:

> - "Round stone door" is 2.6 m across in an opening 3.0 m wide, as picture 05 shows it: a round stone in a square frame, dark at the corners. Shut means centred in the opening. The 0.2 m left on each side lets no walker through.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 84:

> - The gap's point, [-1.2, 0, 0], lies on the line of the corridor's left wall. That is ruled already: it marks the gap and is not a rail, and the walker steps to the side between the end of the walls and the door (`kit/02-SUBJECT.md`, line 310).

## Part B · Rules in words (no data changed)

`kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed), line 108:

> - Round door's 0.5 m gap behind the Left wall's corner (reported 9:02 AM MT): stays as laid. The performer sliding along the door through the closing gap is acceptable for the squeeze.

## Part A · Two lines of the kit that differ

`kit/addenda/015-one-skin-the-rig-in-code-no-action-played.md`, Part A · Two lines of the kit that differ, line 34:

> - The pieces of the escape and the round door (`kit/03-METHOD.md`, lines 247 and 255), the spiked logs and the boat follow the same reading when they are built. Which of them bends is the builder's to say.

## Part A · The entry and its new value

`kit/addenda/016-the-stone-disc-in-the-layout.md`, Part A · The entry and its new value, line 10:

> - The entry: `areas[2]` (id `2a`, "The crossing"), `solids[8]`, "Stone disc in the shallows by the steps".

`kit/addenda/016-the-stone-disc-in-the-layout.md`, Part A · The entry and its new value, line 11:

> - Before (as the ninth pass, addendum 014, left it): `centre` `[1.3, -1.53, 23.0]`, `size` `[0.85, 0.12, 0.85]`; its note said "Size UNKNOWN: 0.85 is the socket hole it has to fit (picture 05)."

`kit/addenda/016-the-stone-disc-in-the-layout.md`, Part A · The entry and its new value, line 12:

> - Now: `centre` `[1.3, -1.54, 23.0]`, `size` `[0.4, 0.1, 0.4]`. The disc is 0.40 m across and 0.10 m thick. Its underside lies where it lay, at y -1.59, 0.01 m over the eighth step's top, so its middle is 0.01 m lower.

`kit/addenda/016-the-stone-disc-in-the-layout.md`, Part A · The entry and its new value, line 13:

> - Its note, from "Size" on, now reads: "Size RULED (the lead's note n2620 of Dec 4, 2026, points 1 and 2): 0.40 m across and 0.10 m thick, one thing of one size in the shallows, in his two hands and in the socket; before, 0.85 by 0.12 m, the socket hole of picture 05, which stays the carved surround at the door. Its underside lies where it lay (0.01 m over the eighth step's top), so its middle is 0.01 m lower; at 0.40 m it lies on that step whole or overhangs less: not measured again here. Picked up here and carried to the gate, about 23 m."

## Its area in `world/layout.json`

Copied from `world/layout.json` by the script so that the sheet can be read; the layout stays the source and wins (`kit/02-SUBJECT.md`, The route, line 47).

The area:

```json
{
  "id": "4",
  "name": "The gate",
  "bounds": {
    "min": [
      -9,
      -2.2,
      -3.2
    ],
    "max": [
      9,
      20,
      4
    ]
  },
  "fog_end_m": 25,
  "water_level_y": -1.2,
  "bed_y": -2.2,
  "note": "Forecourt 4 deep, temple front 11 wide and 5.5 high (inventory). Tier heights and setbacks are CHOSEN from picture 05. Escape: the round door is rolling shut; the walker gets through a gap about 0.5 m wide at its left edge as seen from outside (x -1.5 to -1.0).",
  "unit": "gate",
  "floor_y": 0,
  "floor_note": "forecourt paving",
  "water_note": "Beside the forecourt only; the forecourt is dry."
}
```

`solids` (22):

```json
{"name": "Forecourt paving", "kind": "floor", "shape": "box", "centre": [0.0, -1.1, 2.3], "size": [11.0, 2.2, 3.4], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Slabs 0.5 to 0.9. Top at y 0, level with the causeway."}
{"name": "Sill slabs under the door", "kind": "floor", "shape": "box", "centre": [0.0, -1.1, -0.2], "size": [3.0, 2.2, 1.6], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "The origin of the frame is the centre of this threshold."}
{"name": "Water round the forecourt, left", "kind": "water", "shape": "box", "centre": [-7.25, -1.21, 0.4], "size": [3.5, 0.02, 7.2], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Water round the forecourt, right", "kind": "water", "shape": "box", "centre": [7.25, -1.21, 0.4], "size": [3.5, 0.02, 7.2], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Temple front, base tier, left", "kind": "wall", "shape": "box", "centre": [-3.75, 0.55, -0.35], "size": [3.5, 1.1, 1.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "11 wide over all (inventory). Ripple-ring relief panels on its face."}
{"name": "Temple front, base tier, right", "kind": "wall", "shape": "box", "centre": [3.75, 0.55, -0.35], "size": [3.5, 1.1, 1.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Temple front, second tier, left", "kind": "wall", "shape": "box", "centre": [-3.325, 1.725, -1.15], "size": [2.65, 1.25, 1.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Temple front, second tier, right", "kind": "wall", "shape": "box", "centre": [3.325, 1.725, -1.15], "size": [2.65, 1.25, 1.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Temple front, third tier, left", "kind": "wall", "shape": "box", "centre": [-3.15, 3.05, -1.95], "size": [2.3, 1.4, 1.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Temple front, third tier, right", "kind": "wall", "shape": "box", "centre": [3.15, 3.05, -1.95], "size": [2.3, 1.4, 1.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Top blocks, left", "kind": "wall", "shape": "box", "centre": [-2.9, 4.625, -2.7], "size": [2.0, 1.75, 1.0], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "Two groups of three blocks (inventory). Top at 5.5."}
{"name": "Top blocks, right", "kind": "wall", "shape": "box", "centre": [2.9, 4.625, -2.7], "size": [2.0, 1.75, 1.0], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Door jamb, left", "kind": "wall", "shape": "box", "centre": [-1.75, 1.5, -0.2], "size": [0.5, 3.0, 1.6], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Opening 3.0 wide, 3.0 high (inventory)."}
{"name": "Door jamb, right", "kind": "wall", "shape": "box", "centre": [1.75, 1.5, -0.2], "size": [0.5, 3.0, 1.6], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Door lintel", "kind": "wall", "shape": "box", "centre": [0.0, 3.375, -0.2], "size": [4.0, 0.75, 1.6], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Wall above the lintel", "kind": "wall", "shape": "box", "centre": [0.0, 4.075, -1.95], "size": [4.0, 0.65, 1.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "Under the tree."}
{"name": "Round stone door", "kind": "prop", "shape": "cylinder", "centre": [0, 1.45, -0.15], "size": [2.6, 2.6, 0.3], "turn_y_deg": 0, "moves": true, "basis": "CHOSEN", "note": "2.6 across (CHOSEN from 2.4 to 2.7), 0.3 thick. Rest: shut, centred in the opening. Travel: rolls 2.9 m to the walker's right (+x) into a pocket behind the right jamb. CHOSEN: picture 13 leaves the last gap at the door's right edge seen from inside, so the pocket is on the +x side. Socket hole 0.85 across, right through the door.", "axis": "z", "travel": [2.9, 0, 0]}
{"name": "Pocket for the round door", "kind": "void", "shape": "box", "centre": [2.9, 1.45, -0.15], "size": [2.8, 2.9, 0.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "Slot inside the right jamb and base tiers. No picture shows a slot."}
{"name": "Leafy vines and hanging roots over the door", "kind": "prop", "shape": "box", "centre": [-0.6, 1.8, 0.25], "size": [1.8, 3.2, 0.4], "turn_y_deg": 0, "moves": true, "basis": "ESTIMATED", "note": "About 12 leafy strands over the left half and 15 thin roots (picture 05). Hacked off by the walker; they fall up to 3 m."}
{"name": "Giant tree on the roof (front trunk)", "kind": "tree", "shape": "cylinder", "centre": [-0.1, 11.875, -2.0], "size": [2.5, 16.25, 2.5], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "2.5 thick at the roof line (inventory). Roots up to 0.4 thick pour over the lintel and both sides. See choices: one tree or two.", "axis": "y"}
{"name": "Trunk in the fog, left of the front", "kind": "tree", "shape": "cylinder", "centre": [-7.6, 6.9, -1.5], "size": [1.8, 18.2, 1.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Picture 05. Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
{"name": "Trunk in the fog, right of the front", "kind": "tree", "shape": "cylinder", "centre": [7.8, 6.9, 0.5], "size": [1.8, 18.2, 1.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Picture 05. Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
```

`openings` (1):

```json
{"name": "Round door opening", "centre": [0, 1.5, 0], "width": 3.0, "height": 3.0, "leads_to": "5", "basis": "ESTIMATED"}
```

`doors` (1):

```json
{"name": "Round door opening", "p": [0, 1.5, 0], "width": 3.0, "height": 3.0, "from_unit": "gate", "to_unit": "logrun"}
```

`path` (2):

```json
{"p": [0, 0, 1.2], "stop_s": 17, "note": "Hack the vines off the door (6 s). Fit the stone disc into the socket and turn it with both hands (6 s). The door rolls aside (5 s)."}
{"p": [0, 0, 0], "stop_s": 0, "note": "Through the door."}
```

`fires` (0):

```json
```

`cameras` (1):

```json
{"picture": "references/drafts/scene-round-1/Swamp Temple Expedition - SR1 05 Gate - 2720x1530.png", "scene": "05 The gate", "picture_size": [2720, 1530], "p": [-0.08, 1.07, 12.5], "look_at": [-0.076, 1.43, 7.513], "vfov_deg": 29.16, "fit": "MEASURED over 11 points: mean 40 px (1.5 percent of width), worst 72 px (2.6 percent) at base tier right foot. Passes.", "fit_numbers": {"points": 11, "mean_px": 40.4, "worst_px": 71.8, "mean_pct": 1.48, "worst_pct": 2.64, "passes": true}}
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
- `kit/01-BRIEF.md`, What it is; The film; The nine moments.
- `kit/02-SUBJECT.md`, 02 · The subject; The world and subject; The route; Mechanisms; Things the walker holds or picks up; Light by area; Air and surface effects by area; What the walker can do; How danger works; The pick-up messages; Views no picture shows; Pieces.
- `kit/03-METHOD.md`, The parts register and fallback chain; The places; Hero things; Light and the carried light; Water; Rooms that break; The hands and the tools.
- `kit/04-LOOK.md`, 1. The bar; 2. What sells the subject; 3. The light; 5. Exposure, tone and colour; 6. Glow.
- `kit/05-ARCHITECTURE.md`, Folders; The state; The helper commands; Tests.
- `kit/06-ASSETS.md`, The scene pictures and the thing pictures; Settled differences.
- `kit/07-QUALITY-BAR.md`, Machine checks; Judged views; Until the sets exist.
- `kit/08-BUILD-ORDER.md`, Phase 0 · Ground truth; Phase 2 · Engine and blockout; Phase 3 · The look sample (quality team); Phase 4 · The remaining units.
- `kit/09-QA-GAUNTLET.md`, The product; The picture.
- `kit/10-KICKOFF.md`, The three review stops; The limits you have.
- `kit/12-SOUND.md`, 5. Spending; 8. In the world.
- `AGENTS.md`, What you are making; Stop conditions; Showing the work.
- `kit/addenda/005-calls-of-the-night-sound-test-parts.md`, Part J · What a part is made of.
- `kit/addenda/006-a-status-and-its-turn-cue-list.md`, Part C · The cue list of Swamp Temple Expedition, and three readings.
- `kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words; Why it exists.
- `kit/addenda/009-the-layouts-seventh-pass.md`, Part A · The entries of `world/layout.json` that change; Part B · Rules in words (no data changed); Why it exists.
- `kit/addenda/014-the-layouts-ninth-pass.md`, Part C · Two lines read.
- `kit/addenda/015-one-skin-the-rig-in-code-no-action-played.md`, Part A · Two lines of the kit that differ.
- `kit/addenda/016-the-stone-disc-in-the-layout.md`, Part A · The entry and its new value.
- `kit/addenda/README.md`, Addenda.
