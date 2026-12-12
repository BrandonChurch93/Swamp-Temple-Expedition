# The strand, take 181: hand-in (near, Dec 12)

FIRST LINE, as the closing lines ask: this hand-in CHANGES WHAT MY NEW CASE PROVES (the case stands nowhere on main): its run is now asked in the picture's unit with a number from S03 alone, by the lead's terms in n4555. It waits on its branch for the lead's ruling. No kit sentence is bent. No standing case is edited. No look number, no config number. Nothing is marked complete; the deputy looks and scores.

Written Dec 12, 2026, 8:48 AM MT (clock read).

## The head

Branch `agent/scenes-near-strand`, head **01ec53fd2ff98e1b3d217d2263ba7c4c8e5fb326**. On main `1b9ffa497ae222e081f311b3d978131ecf45120b` (merged, never rebased; no file met). Commits over take 180's head `3e3c443cf`: `1d82e3f30` (trial 181: the row and the sheet), `8d96a41fa` (main merged in), `2b6b8d425` (take 181 written down; its case number 6 is CORRECTED by the next), `01ec53fd2` (the case's number from S03 alone).

## What a player gains

The moss that hangs from the crossing's six trunks and the landing's seven is lighter (colour times 1.6, as take 180) and hangs in threads, fuller than take 180's haze: five of every seven strand texels kept, in threads 2.4 wide (take 180: four of seven, 1.2 wide).

## Files, against main 1b9ffa497 (9 files, 268 lines added, 19 changed in PARTS.json)

- `public/models/boardwalk/hanging-moss-thread.colour.png`: new; sha256 `c79e27674365ea64bc0a7b825d29c9f7b54fe91d6c6b3ed5f5e3fa4e0284861a`, 1,198,443 bytes.
- `public/models/boardwalk/models.json`: 13 `mapsByFile` rows, lines 4290 to 4348 (six crossing trunks) and 4386 to 4427 (seven landing trunks).
- `pipeline/generated/boardwalk/thread_sheet.py`: new, 67 lines, no `bpy`.
- `pipeline/generated/boardwalk/sheets.params.json`: lines 23 to 25 (row `threads`: gain 1.6, runFrom 7, runTo 5, lenPx 40, widePx 2.4, wanderPx 6, wanderLenPx 30, thinPx 2; `threadsNote`).
- `src/scenes/crossing/models.test.ts`: lines 17 to 18 and 522 to 603 (the one new case).
- `ASSETS.md` line 1182; `pipeline/generated/boardwalk/RECIPE.md` lines 89 to 104; `src/scenes/REPORT-near.md` lines 5 to 17.
- `parts/PARTS.json`: by `npm run parts` alone (unchanged by it on this head).

No new config number. The row's two changed numbers (runTo 4 to 5, widePx 1.2 to 2.4) are the maker's, in `sheets.params.json`.

## The case's number, by the lead's terms

"The number comes from S03 alone, measured by code, middle and spread written in the line; never from the take's own reading; set once, not moved for this take. If take 181 fails it, it does not land on that case. The unmarked reading still decides."

- What I had first (commit 2b6b8d425, by n4540): `STRAND_RUN_TEXELS` 6. Told plainly: 6 was S03's three-quarter run in pixels laid on a count of sheet texels, and it equals take 181's own sheet reading (6 texels). That does not meet the terms. That head was never handed in; it lies in the branch's history under the head.
- S03 BY CODE (`strand_measure.py`, read only, raw log `play/wisps/raw-strand-measure.log`, Dec 12, 5:24 AM MT): in the box 1820, 10, 2180, 290, where its moss hangs before bright fog (share 0.248; 4,037 level runs): quarter 1, **middle 2**, three quarters 6, ninth of ten 16 px. In three other boxes of S03, which hold trunk and dark leaf beside the moss (shares 0.61 to 0.73), the middles are 3 (2200, 0, 2600, 260), 4 (60, 60, 700, 480) and 4 (2200, 60, 2700, 430, measured today, `take-181-raw-S03-measure.log`).
- THE NUMBER, set once: `STRAND_RUN_PX` = 2, S03's middle in its moss box.
- THE UNIT: S03 gives pixels of a 2,720 px picture; a test cannot draw a still. So the case views the sheet small: its alpha averaged over 4 by 4 texels and cut at the look's cut, the middle of the level runs of what is left. `STRAND_FAR_TEXELS` = 4 comes from the files BEFORE the take alone: of 1, 2, 4 and 8 it is the size at which the folder's sheet gives the level runs its stills of crossing.test measured (4 and 11 px; `trial-181-raw-far-model-1.txt`). It is a model, not a draw, and it is my choice: if the lead will not have a model in the case, the take lands without the run part of the case (the rest asks no number of S03) and I do not move the number.
- RUN ONCE EACH after both numbers were set: on main 1b9ffa497's files (its `models.json` laid under the case) RED: 13 trunks, "runs 4 px across at the middle when seen at the crossing's size (7 texels of the sheet)" and "1.00 times as light" (`take-181-raw-case-S03-number-on-main-files.log`). On take 181's files GREEN, 10 passed (`take-181-raw-case-S03-number-on-take-181.log`, `take-181-raw-case-green.log`). The first number's run on main's files (6 texels; red, 1 failed, 9 passed) is kept too: `take-181-raw-case-first-number-6-red-on-main-1b9ffa497.log`.
- Told plainly: take 181 meets the number at its edge (the python model gave 2 px, the still 2 px, the number is 2). The spread is not asked by the case: the still's three quarters are 4 px against S03's 6.

## MEASURED on film stills, unmarked (strand_measure.py; level runs middle / three quarters, px; share of the box)

| still | colour | light over fog | runs | share |
|---|---|---|---|---|
| crossing, before (wisps' head) | 117, 98, 71 | 0.42 | 4 / 11 | 0.38 |
| crossing, take 180 | 177, 158, 124 | 0.67 | 1 / 2 | 0.058 |
| crossing, take 181 | 169, 150, 116 | 0.64 | 2 / 4 | 0.156 |
| crossing: S03 (its moss box) | 186, 155, 104 | 0.65 | 2 / 6 | 0.25 |
| landing, before (take 177) | 74, 64, 48 | 0.43 | 6 / 17 | 0.446 |
| landing, take 180 | 114, 100, 77 | 0.66 | 2 / 4 | 0.264 |
| landing, take 181 | 104, 92, 70 | 0.61 | 3 / 6 | 0.331 |

Crossing box 2200, 60, 2700, 430; landing box 1240, 20, 1540, 240. Still short of S03: the moss's share at the crossing (0.156 against 0.25).

## The pairs (unmarked, film tier, phone size, 844 px), on this branch under `play/strand/`

TOLD PLAINLY: the stills of take 181 were drawn on the trial's tree (1d82e3f30 and its two files), BEFORE main 1b9ffa497 was merged in; no still was drawn on the last head. The tier is film; n4512 said "preview" and my question of mail 80 on the tier has no answer yet.

- Beside S03: `strand-trial-181-crossing.test-beside-S03-phone-844.png`.
- Beside S01: `strand-trial-181-landing.test-beside-S01-phone-844.png`.
- Crossing, take 180 and take 181: `strand-trial-181-take-180-and-trial-181-left-cut-phone-844.png`, `…-right-cut-phone-844.png`.
- Landing, take 180 and take 181: `strand-trial-181-landing-take-180-and-trial-181-top-cut-phone-844.png`.
- Before (wisps' head / take 177) and take 180: `strand-180-wisps-head-and-take-180-left-cut-phone-844.png`, `…-right-cut-phone-844.png`, `strand-180-landing-177-and-take-180-top-cut-phone-844.png`.

## What I ran on the last head (raw logs here, WHO, HEAD, COMMAND, RC)

- `npx tsc --noEmit -p .`: RC 0 (`gates-01ec53fd2-raw-tsc.log`).
- `node tools/parts.mjs --check`: RC 0 (`gates-01ec53fd2-raw-parts.log`).
- `npm run build -- --mode working`: RC 0, 4 s (`gates-01ec53fd2-raw-quick-build.log`).
- The quick list whole (`npm test -- <the files of tests/QUICK-SET.txt>`; tests/tools ride in it): Test Files 332 passed (332); Tests 3276 passed | 1 expected fail | 2 skipped (3279); RC 0; 323 s; least free disk 643 MB (`gates-01ec53fd2-raw-quick.log`, `gates-01ec53fd2-least.txt`). Slow files: none named by the run beyond the list's own.
- `npx vitest run src/walk/person-coarse.test.ts`, alone, after the list: Test Files 1 passed (1); Tests 5 passed (5); RC 0; 307 s (`raw-person-coarse-01ec53fd2.log`). Its sums are the ones the file keeps and its third case asserts ("gives the same inputs, the same calls at the device and stands in the same places as before"): 41,158 ticks; inputs b8a368bc4328c5fa91ca1eb94732bf3aa644f7f171390689cdde8a17a6529a42; calls f60dd14efed2ae956ef66439e82135b13cd6b75184270f5f9c44e395bd82051f; stood 13e9fa01ad4788db60fca01fce39446834854593a62778272126e78599e1110f. The file is unchanged since take 180's head.
- The case alone (`npx vitest run src/scenes/crossing/models.test.ts`): on main 1b9ffa497's files RC 1, 1 failed, 9 passed; on take 181's files RC 0, 10 passed.
- The same gates ran green on the head before (2b6b8d425, 8:31 AM MT): 332 files, 3,276 passed, 1 expected fail, 2 skipped, 320 s; least 545 MB (`gates-2b6b8d425-*`).
- Not run: `tests/tools` apart from the list (no row's state changes); any still on the last head.

`tests/core/page.test.mjs`: this take changes what the page loads (a sheet and 13 rows); the file was NOT run by me on this head. My machine can run it only with 985 MB or more free; it has 688 (the red page file's site, 345 MB, stays by n4555).

## Slips and heavier steps, told plainly

- n4533's site builds dipped to 524 MB where I had counted 532.
- Mail 82 said take 181 would not make 8:45 AM while my machine did not answer and the clock could not be read; the hour was 8:28. Corrected in mail 83.
- A rule-10 line of 8:37 AM said "twenty minutes ago" by guess; mended to the clock's 8:31 AM in the file.
- At 7:15 AM I printed a still's whole `.json` to the screen; earlier listings were too long.
