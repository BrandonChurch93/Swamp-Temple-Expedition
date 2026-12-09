# Faults

One fault list a unit. It is carried from round to round and never started again from nothing (`kit/shared/quality-bar.md`, rules 38 to 45; `kit/07-QUALITY-BAR.md`, The severity scale). Started by the Builder in Phase 0, step 15, Dec 2, 2026, 6:29 PM MT. No unit has been judged yet, so every list reads `none`.

This file restates no rule. Where it and a kit file differ, the kit file is the plan.

## How a fault is written

One row a fault, under its unit (rule 39):

| No. | Found (round, MT) | Time in the clip | Place in the frame | Kind | How bad | Cropped picture | State | Words |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

- No.: the unit's name and a number from 1, for example `boardwalk-1`. A number is never used twice and a row is never removed.
- Time in the clip: where it was found in the unit's clip. A fault found on a still names the view in its place.
- Kind: one kind of the list below, by its name.
- How bad (rule 41): severe, major or minor, as the two fresh reviewers of the round found it. A note of Brandon's about the picture is severe and stands in his own words (rule 43).
- Cropped picture: the path of the crop. A crop is cut out and never enlarged, is at most 1568 pixels on its long side (`kit/PROGRESS.md`, Workspace record), and has nothing drawn on it.
- State: `open`, `fixed` or `declined`. `fixed` is written only on the word of a fresh reviewer who got the before and the after of that one place and the one question of rule 42; the team that made the fix never closes it. A note of Brandon's is closed only by him or by that check (rule 43). `declined` is written only as rule 45 and `kit/07-QUALITY-BAR.md`, What to do with a critic's issues, allow, with the reason beside it: the id of the settled point, or the line of `differences` in `world/layout.json`.
- Words: what the reviewer wrote, or Brandon's words with their time.

A fault that lies in the other team's folders also goes to `kit/REQUESTS.md` (rule 48).

## The kinds

The shared kinds (`kit/shared/quality-bar.md`, rule 40):

- Blurry where it should be sharp
- Stretched or smeared surface
- Visible seam or edge
- Flicker or pop
- Motion that stutters or floats
- One thing reads as another
- Parts pass through each other
- Empty or unfinished area
- Flat or plastic material
- Does not match the approved picture
- Picture and sound out of step

The kinds this project adds (`kit/07-QUALITY-BAR.md`, The severity scale, which says what each means):

- Looks like a game
- Moves like a machine
- Light does not come from a thing

No list of faults from earlier projects exists to check by name (rule 44; `kit/07-QUALITY-BAR.md`, The severity scale). So each unit is checked, before its first number, for every kind above, by name.

## The lists

### `landing` · The landing

none

### `boardwalk` · The boardwalk

none

### `crossing` · The crossing

none

### `causeway` · The causeway

none

### `gate` · The gate

none

### `logrun` · The log run

none

### `roots` · The hall of roots

none

### `flooded` · The flooded room

none

### `sideroom` · The side room

| No. | Found (round, MT) | Time in the clip | Place in the frame | Kind | How bad | Cropped picture | State | Words |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `sideroom-1` | No round: found by the lead's measure of a proof still, Dec 8, 2026, 11:03 PM MT; proven by `walk_builder`'s probe, 11:16 PM MT | No clip: the still of the walker at the preset `sideroom`, tick 0 | The whole frame: 921,600 px of one part, the side passage's roof | Parts pass through each other | Not graded: no two fresh reviewers have seen it (rule 41). The lead's reading: severe if the live walk carries him upright there, because the viewer then looks from inside the roof. Dec 8, 2026, 11:36 PM MT: the condition of the lead's reading is now met, so the lead's reading is severe (a reading, not the grade) | none | `open` | The lead, Dec 8, 2026, 11:20 PM MT: "The layout's roof over the side passage (lowest face y 0.5, x -5.2 to -2.65) does not rise with the six steps: at the stair's head an upright walker's eyes (1.65 m) are over that face from x -4.41 to -5.2, by 0.15 m on the landing and 0.305 m on the raised slab. The sideroom preset stands his eyes inside the roof's box, so its frame is the roof alone. The performer's take lowers his head there (whole.ts line 573): 746 ticks under the roof, none over, closest 0.08 m under it at tick 28722." The live walk's eye there: UNKNOWN until `walk_builder`'s line. The camera's near distance: 0.05 m (`engine.cameraNearM`). The mend is drafted only; nothing of it is built before the lead's word. Added Dec 8, 2026, 11:36 PM MT, on the lead's word: the live walk carries him upright there. No code lowers his head under a roof (MEASURED by reading): `src/capture/desktop.ts` line 195 (the head stands at eye height unless the lower key is held), `src/capture/headset.ts` line 118 (the tracked head as it is), `src/walk/state.ts` lines 337 to 340. `walk_builder`'s probe of 11:31 PM MT (STATED): 37 ticks from x -4.41 to -5.2, eyes over the roof's lowest face at 37 of 37, at most 0.305 m; with the lower key held, 0 of 37. |

### `heart` · The heart

none

### `escape` · The escape

none

### `alligator` · The alligator

none

### `spider` · The spider

none

### `hands` · In your hands

none
