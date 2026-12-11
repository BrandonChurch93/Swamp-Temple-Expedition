# The register's stand-in rows that are mine, and a first built form for the first one met (note n3956)

Written 11:28 PM MT, Dec 10, 2026 by hero_second_builder. Read from `parts/PARTS.json` on main `e7569ee2e` and from git; MEASURED unless it says otherwise. Nothing is written in the build for this: no source, no row, no file. No picture judged, no trial draw, no look round.

## The rows

`parts/PARTS.json` on main has 29 rows whose state reads stand-in; 2 of them carry the mark ended (the roots' two webs), so 27.

| Row | Mine to build? | On what ground |
| --- | --- | --- |
| `causeway.bed-beside-the-causeway` | yes | I made its file and its script (`pipeline/blender/causeway/sample/bed.py`, commit `9e034fd85` on `agent/hero-bed`, on main). |
| `heart.water-at-the-foot-of-the-steps` | STATED mine by n3781 and n3956; one line reads against it | A `/root/room_waters_builder` is live now, and n3781 lifted "the room waters, a fresh try". I do not know what that builder holds. Say whose the two are. |
| `heart.puddle-in-front-of-the-altar` | the same | the same |
| `causeway.swamp-water-causeway-left`, `-right` | not given to me | They lie in my unit, but no note gave them to me; the outdoor waters (landing, boardwalk, crossing, causeway, gate: 7 rows) read as one water with one keeper. Say if these two are mine. |
| `gate.round-stone-door` | no; and not near's | By git it was made on `agent/scenes-far`: its file `public/models/gate/stone/round-stone-door.glb` came to main in commits `11d080cbf` (take 2), `e2c4a3e00` (take 3), `0588fee67` (take 57), `53966cce8` (take 60), and `src/scenes/gate/stone.ts` in `a5112fba3` from that branch and in `5db1736d7` by `agent/scenes-far-flag`. Each of the six is an ancestor of the branch named (by `git merge-base`). `/root/scenes_far_builder` is live. I never wrote a file of it. |

The other 20 rows (the flooded room's, the side room's, the escape's, the hands' messages, the other waters) are not mine.

## The first one a visitor meets: the bed beside the causeway

The causeway is the fourth unit of the route; the heart is the tenth.

### What replaces the grey shape

Nothing new has to be made. The grey shape is already replaced on main: the made file is drawn in the place of the stand-in, as a recorded stand-in (the lead's rulings in n3735 and n3764: "recorded 4, never a pass"). The first built form I would offer is that file as it stands.

### By which files

- `public/models/causeway/bed-beside-the-causeway.bed.glb` (one file at every tier), written by `pipeline/blender/causeway/sample/bed.py`.
- Its record under `beds` in `public/models/causeway/models.json`.
- Laid by `src/scenes/causeway/sample/head.ts` (`bed`), drawn by `src/scenes/causeway/draw.ts`.

What would change for the row to read built, and only on the lead's word:

1. `src/scenes/causeway/parts.json`, the bed's row: `state` built, `madeOf.by` script, `madeOf.script` = branch `agent/hero-bed`, commit `9e034fd8588e149fa4e32a88e25f8e822ce5f116`, path `pipeline/blender/causeway/sample/bed.py`.
2. The register `parts/PARTS.json`, written again by `npm run parts`: tools' file, not mine.
3. The words that say recorded stand-in: `ASSETS.md` line 445 and the phrase in `RECIPE.md` (line 579 when I wrote it).
4. The flag follows the row by code: `readsStandIn` in `head.ts`, held both ways by the fifth case of `bed.test.ts`. No source changes for it.
5. My own case `tests/scenes/hero-waters.test.ts` asks the flag true for the bed. It would have to ask that the flag follows the row. That changes what a test proves, so it is named here first and waits for the lead.

### By which numbers it is checked (all by node, on main today)

`src/scenes/causeway/sample/bed.test.ts`, 5 cases, and the hero cases:

| What | Number | From |
| --- | --- | --- |
| the file's sum | sha256 `745128a26b58e010c774c22340a7e5adc6cabe71326197b23fca0dbe21728eb6`, 262,568 bytes | the record; the register's row carries the same sum |
| counts | silt: 9,224 triangles, 4,761 points; 14 stones: 168 triangles, 336 points | the record against the file |
| plan | 18 by 16 m (half 9 and 8), the whole plan of the layout's box | `world/layout.json`, size 18, 0.2, 16 |
| height | 0.2 m tall, never over the box's top (-2.2); hollowed by 0.12 m at most | layout size y; the data's dipMostM |
| where it lies flat at the top | within 0.1 m of each of 7 things that stand in the water on it and of the 2 places where a fallen head is laid; free to fall from 0.8 m on | the data's nearM, farM, flatBeside, flatUnder |
| under the water | its top -2.2 under the swamp water's top -1.2 | layout |
| place | the middle of its foot at 0, -2.4, 12, never scaled, drawn once, after the plinths and before the fallen heads, no stand-in of its part beside it | layout centre 0, -2.3, 12 |
| the walk | no floor and no solid of the walk; the open causeway walked end to end | `hero-waters` case |
| the site | loads from the built site by the scene's path | `hero-files` case |

Each broken copy is told by the cases (a cut file, a raised sheet, a moved pose).

### Lines that read against each other (named, not settled)

- The lead's rulings of Dec 10 morning: the bed is "a recorded stand-in, recorded 4, never a pass". The lead's order of 11:12 PM: "a first built form each, checked by numbers". Whether a file that was judged 4 by eye may read built on numbers alone is the lead's to say.
- "Mark nothing built or complete" (n3781) against a row whose state would read built.

## The heart's two waters, in short (if they are mine)

No scene on main hands a built water: `builtWaterOf` in `src/core/draw.ts` is called by no scene. A first built form would be the same sheet handed as built (`is: 'water'`, the flag false) from `src/scenes/heart/draw.ts`, its surface drawn by the look; checked by the layout's numbers (1.4 by 1.5 at top -1.2 over a floor at -1.6; 2.3 by 0.6 at top -0.99 over the paving at -1.0), one per part, and the walk as the hero-waters case has it. It touches what the page loads, and the surface is the look's (`src/world/`, not mine to write). Not begun.
