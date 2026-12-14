# The heart's pool, its surface: a try (not judged, not finished)

Written 6:21 PM MST, Dec 13, 2026 (clock read), by the causeway water builder, for the deputy (notes n4821, n4824).
Every claim is tagged MEASURED (I ran it and saw the result), STATED (someone told me) or UNKNOWN.

## Heads

- main: bd5306b0551f21230a57eeaf6c63a57edf274963 (MEASURED: the branch's base).
- agent/heart-pool-surface: 3905bc9cbc964abdf4f7de48034a5a8fa8339057, ONE commit over main, pushed (MEASURED). `git revert 3905bc9c` takes all of it off: four files, +460 −2 (config/look.json +47; src/world/look.ts +49; src/world/pool.ts +132 −2; tests/world/puddle.test.ts new, 232 lines).
- agent/heart-pool-surface-tries: a9f656a8, the trials, pushed so the trial still's record can be checked; never for landing.
- src/world/index.ts is NOT touched: the yes of n4824 allowed one line there (the mirror taking the room's mist); I wrote it, could not show that it changes the picture, and left it out.

## Step 1, the one line (MEASURED, mailed 5:24 PM MST)

In main the sheet draws 28,636 pixels at the frame's bottom edge (rows 665 to 718 of 720, columns 384 to 1038), frontmost, hidden by nothing; no reader sees it because by the room water's numbers a film 1 cm deep is clear glass: about an eighth of its top mirrors, nothing shines, nothing floats, so the pixels show the dark paving under it (mean tone 46 where S12's same pixels have 65).

## What the commit does

A room's water that has not risen and stands no deeper than 5 cm over the room's bed wears a new block of the look file, `water.puddle` (src/world/pool.ts, `puddleOf`): its own mirror share, a bed that takes the tint of pale gold silt, silt in the water, a rim that wanders inside the sheet's plan with damp floor round it, a shaft's shine where one stands on it, and still leaves placed by a seed (no clock, no chance). Every line of the sheets that reads the block stands under one test (`uPuddle.x > 0.5`), so every other water keeps its lines.

Conditions of n4824:

1. One commit that reverts alone: MEASURED, above.
2. Every number carries its note and source and names itself an ESTIMATE: MEASURED by tests/world/puddle.test.ts (22 numbers).
3. The 14 other views against main at rough, every count 0: MEASURED, `counts.txt`.
4. No parts row moved, the kept take untouched, the part stays heart.puddle-in-front-of-the-altar: MEASURED (no file of parts/, world/ or the walk is in the commit; a test holds the row at 2.3 by 0.6 m, z −43.9).
5. Nothing rests on the yes but this branch: MEASURED, nothing landed, no other branch changed.

## Stills (heart.test, tick 0, 1280x720, the record beside each)

| file | what | tier | commit | sha256 |
|---|---|---|---|---|
| 01.png | main | preview | bd5306b0 | fb1262b1effccb15abdbae2057dcd02776c27221399950286578860932461f10 |
| 02.png | the branch | preview | 3905bc9c | 8c2fee528fbe48a74f3f025a21a20e940fda61d93963d90900a8268cd00962f3 |
| 03.png | the branch | film (16 samples) | 3905bc9c | ba5b308e99152cefe86565804b1ef5ffd04e4d4197f89160d3b88f4df1164e6d |
| trial/larger-sheet-trial.preview.png | a TRIAL, not on the branch | preview | 7ba3e283 (tries) | 11dea7c0014756459e474762720aba13ef12638732c5700197020841f3c6af8e |

All four trees were clean at the draw (`commitDirty` false in each record). I opened each of them whole before sending.

## What I measured (MEASURED)

| | main | the branch | the trial | S12 |
|---|---|---|---|---|
| mean tone under the sheet's own pixels | 46.3 | 50.4 | 53.3 | 64.7 |
| mean tone where S12 has its pool (rows 620 to 700, columns 440 to 900) | 48.2 | 50.7 | 54.6 | 97.5 |
| mean tone of the floor band (rows 560 to 720) | 58.9 | 59.4 | 60.1 | 71.4 |

- heart.test, branch against main at preview: 28,944 pixels differ, all inside the sheet's own place; nothing else in the frame moved.
- The 14 other views at rough: 0 pixels differ in each.
- Tests, one file at a time at 3905bc9c: 55 files, 510 tests passed, none failed (`tests.raw.txt`): the new file, every file of tests/world/, tests/scenes/hero-heart-water and hero-waters, src/scenes/heart/. `tsc --noEmit` exit 0. Not run: page tests, sound tests, the whole run, the gate, the budget.
- Cost: preview still 120 s (main 118 s); film still 436 s; a rough 15 to 62 s.

## What I believe is worse or unknown: said plainly

1. **It does not read as S12's pool, and I do not think a fresh reader will call it one.** Beside S12 the branch shows a thin gold-tinted film with a wandering rim, a damp edge and a few yellow leaves along the bottom edge of the frame. The tone gain is 4 levels; the floor band's is half a level. That is no gain a reader will see in "the floor is dark".
2. **Why, as I read it:** (a) the row is a strip 0.6 m deep at z −44.2 to −43.6, which is the frame's last 54 rows; S12's pool stands at rows 620 to 700, which by the solved camera is z −45.1 to −43.8, and there the build has the raised paving and the stepping slabs. (b) From the judged eye (16 degrees over the water) the mirror holds the dark fronts of those slabs and the shaded foot of the altar: a trial with the sheet a whole flat mirror gave an even dark grey, mean 32. No root and no sky is in it. (c) No shaft stands on the puddle in main: "Open sky over the heart" falls straight down at x 2.5, the puddle ends at x 1.2. The gold in S12 is sunlight on the pool.
3. **The size it would need (an ask, not done):** the drawn sheet 2.3 by 1.8 m, z −45.4 to −43.6: the row's front edge and width kept, 1.2 m further toward the altar. In the trial still the low paving floods, the raised slabs stand in water, and the water sits where S12 has it. It is still dim (54.6 against 97.5): it needs the light builder's shaft on it as well. In that trial the layout row was untouched and only src/scenes/heart/draw.ts stretched what is drawn (the trial also carried the index.ts line the branch leaves out); whether the walk or the take then stays as it is I did not test: UNKNOWN. draw.ts is not in my yes, so I stop here for your word.
4. `bedTint` is over 1 in red and green (1.45, 1.2, 0.65): it makes the bed under the water paler than the dry paving, which wet stone is not. It is a choice for S12's gold that keeps the floor's own light and shade. Open to the lead; at 1 the puddle is darker than main.
5. `sunShine01` and `sunSharp` (the shafts' shine): UNKNOWN in the picture. No shaft reaches the puddle, so no still has shown it; only the tests hold the numbers. When the light builder leans the shaft onto the pool this must be looked at.
6. The mirror at the low eye is about 0.37 of the top; with the stones as they are it adds dark, not shape. If the shape builder lowers or moves the slabs the mirror opens to the roots: UNKNOWN until then.
7. The leaves are lit by the room's soft light and the shafts only, not by the dappled sun the floor has: under a sun patch they are dimmer than they should be.
8. The escape's area (id 9) holds the heart's plan, so its water at a calm state is the same one sheet and wears the block too (a test says so). In the escape's judged state the water is risen and wears none of it (escape.test: 0 pixels differ).
9. Rough tier and film size (3840x2160) of heart.test from this head: not drawn. UNKNOWN.

Nothing here is finished or accepted: only Brandon's word finishes a unit.
