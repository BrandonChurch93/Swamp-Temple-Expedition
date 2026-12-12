# The strand, trial 181: fuller threads, one draw of each view (near, Dec 12)

Written Dec 12, 2026, 8:06 AM MT (clock read). A TRIAL, not a hand-in. No kit sentence is bent. On the trial's branch the case of take 180 is red on purpose and is NOT changed; to hand the trial in, that case's own number would move (STRAND_RUN_TEXELS 4 to 6), which changes what my new case proves: it waits for the lead's ruling. Nothing is marked complete. No paid call. No look number.

## Why

Take 180 (agent/scenes-near-strand 3e3c443cf14da1b886bb0a644a3267fa28510efc) was built as ordered ("colour times 1.6, the cut-out thinned from 7 to 4 texels"). At the crossing, seen from far, its threads are about one pixel wide and the moss reads as a faint sparse haze, thinner than S03's (mail 80).

## What the trial changes

Branch `agent/scenes-near-strand-trial`, head **1d82e3f30f12d98121a84d61bb605085000158a5**, one commit over take 180's head, two files:

- `pipeline/generated/boardwalk/sheets.params.json`, row `threads`: `runTo` 4 to 5 (of 7), `widePx` 1.2 to 2.4. The colour gain stays 1.6.
- `public/models/boardwalk/hanging-moss-thread.colour.png`, made again by the same script: 1,198,443 bytes, sha256 c79e27674365ea64bc0a7b825d29c9f7b54fe91d6c6b3ed5f5e3fa4e0284861a.

Not done on the trial: `npm run parts`, the row's note, ASSETS.md, the case. The case on the trial: RC 1, 13 faults, "runs 6 texels across at the middle" (`raw-case-on-trial-181.log`).

## How the two numbers were chosen: by code, before any draw

`far_model.py` (scratch, on my machine) averages a sheet's alpha over k by k texels, as a smaller mip level does, cuts it at the look's cut and measures the strand's level runs. At k = 4 it gives the folder's sheet 4 / 11 and take 180's sheet 1 / 3, where the stills of the crossing measured 4 / 11 and 1 / 2: the model fits. S03 measures 2 / 6. Of twelve rows tried in the model (`raw-far-model-1.txt`, `raw-far-model-2.txt`), runTo 5 with widePx 2.4 gave 2 / 4 at k = 4 and 0.65 of the folder sheet's share (S03 has 0.66 of our old share), with the thinnest threads near by among those that did. The draw then MEASURED 2 / 4.

## MEASURED on the film stills (same boxes as take 180's table; unmarked stills; by code)

| | strand's middle colour | strand's light over the fog's | level runs, middle / three quarters, px | strand's share of the box |
|---|---|---|---|---|
| crossing: before (wisps' head) | 117, 98, 71 | 0.42 | 4 / 11 | 0.38 |
| crossing: take 180 | 177, 158, 124 | 0.67 | 1 / 2 | 0.058 |
| crossing: trial 181 | 169, 150, 116 | 0.64 | 2 / 4 | 0.156 |
| crossing: S03 | 186, 155, 104 | 0.65 | 2 / 6 | 0.25 |
| landing: before (take 177) | 74, 64, 48 | 0.43 | 6 / 17 | 0.446 |
| landing: take 180 | 114, 100, 77 | 0.66 | 2 / 4 | 0.264 |
| landing: trial 181 | 104, 92, 70 | 0.61 | 3 / 6 | 0.331 |

On the sheet itself: take 180 run 4 / 7, share 0.157; trial 181 run 6 / 12, share 0.193; the folder's 7 / 26, share 0.264.

## SEEN by me (not a score)

- Crossing: the trial's moss is present again as hanging threads, pale, and nearer S03's than either the dark hanks before or take 180's haze. It is still lighter in mass than S03's.
- Landing: a little fuller than take 180 and still fine and pale; far from the dark hanks of take 177.
- Of the two, the trial reads better to me at the crossing and no worse at the landing. The choice is yours and the lead's.

## The stills and pairs (film tier, 2720 x 1530; all unmarked; phone copies on the report branch under play/strand/)

- `strand-trial-181-crossing.test.png`: drawn 7:31 to 7:49 AM on the trial's branch with the two files changed and not yet committed (the same two files as commit 1d82e3f30). 1,073 s; lowest free 932 MB.
- `strand-trial-181-landing.test.png`: drawn 7:50 to 8:05 AM on 1d82e3f30, clean tree. 903 s; lowest free 934 MB.
- `strand-trial-181-take-180-and-trial-181-left-cut-phone-844.png`, `...-right-cut-phone-844.png`: the crossing, take 180 at the left, the trial at the right.
- `strand-trial-181-crossing.test-beside-S03-phone-844.png`.
- `strand-trial-181-landing-take-180-and-trial-181-top-cut-phone-844.png`: the landing's top, take 180 at the left, the trial at the right.
- `strand-trial-181-landing.test-beside-S01-phone-844.png`.

## If the trial is chosen, what a hand-in would need

The trial's two files on the strand's branch; the row's note and ASSETS.md brought to the new numbers; the case's STRAND_RUN_TEXELS 4 to 6 (named in the first line, the lead's ruling first); `npm run parts`; the gates and person-coarse again. About 15 minutes.

## Heavier than counted

Nothing. Lowest free on the work disk 932 MB; the memory disk stood at 3,139 MB, nothing written there.
