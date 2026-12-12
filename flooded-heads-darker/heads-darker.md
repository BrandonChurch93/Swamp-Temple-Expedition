# The flooded room beside S09: the carved heads darker (a trial)

Written by the look's builder, Dec 12, 2026, 3:35 AM MT. Branch `agent/look-flooded-heads-darker`, one commit
45b0a024aad9331664a4cdaa75af503f664b1962 on `agent/look-flooded-heads-2` 470129d69 (itself on main 0b1baf1ec). A
stand-in: nothing here says how the heads read. The helper looks and scores.

No standing test line is changed. No kit sentence is bent. One case is added.

## The order

The helper's notes n4434, point 1, and n4440, point 4: "the two right-wall heads and the near one darker toward
S09 (your own numbers: near head take 101,89,69, S09 65,62,55). The heads' row only; the room's water is not
touched." The reviewer on the take before: "Even cream like plaster or bone; they glow against the dark wall"; the
two on the right wall "Far paler than p3's dark wet heads there"; the moss "Dark dabs and specks; p3 has bright
green runs from the eyes".

## The mend, in config/look.json alone

Six numbers of the room's own row for its heads, each with a LOG line in its Note:

| number | the take before (470129d69) | this take |
| --- | --- | --- |
| surfaces.byName.flooded-head-stone colour | [0.26, 0.255, 0.25] | [0.234, 0.224, 0.222] |
| darkColour | [0.06, 0.059, 0.056] | [0.016, 0.016, 0.014] |
| moss01 | 0.36 | 0.39 |
| mossMaskTimes | 2 | 2.5 |
| surfaces.mossRunsByName.flooded-head-stone run01 | 0.6 | 1 |
| runDownM | 0.6 | 0.78 |

No code line changed. No water value, no light, no air, nothing of the shaft, of the roof or of the heart. The
causeway's row is not changed.

## MEASURED

View flooded.test, preview tier (4 samples a pixel), 2720 by 1530; the mean of a box as stored, by
`out/work/flooded/mean.py`. Boxes as shares of the picture: the near head ours 0.845 0.27 0.90 0.42, S09's
0.85 0.37 0.93 0.55; the lower head of the right wall ours 0.715 0.52 0.765 0.66, S09's 0.73 0.52 0.79 0.65 (this
box is new, picked by eye from the pair, nothing drawn); the back middle head ours 0.485 0.45 0.52 0.55, S09's
0.495 0.44 0.53 0.54.

| still | numbers changed | the near head | the lower right head | the back middle head |
| --- | --- | --- | --- | --- |
| main (the causeway's row) | | 50, 49, 34 | 55, 58, 46 | 50, 51, 41 |
| the take before | | 101, 89, 69 | 112, 103, 85 | 90, 83, 68 |
| trial 1 | colour, darkColour [0.03, 0.029, 0.026], the runs | 88, 76, 57 | 86, 79, 61 | 75, 69, 55 |
| trial 2, this take | trial 1 and darkColour, moss01, mossMaskTimes | 84, 72, 54 | 82, 75, 58 | 72, 66, 52 |
| S09 | | 65, 62, 55 | 66, 63, 54 | 112, 105, 91 |

Between the take before and this one 253,161 pixels of 4,161,600 differ by over 6 in a share, all between 0.35 and
0.96 of the width and 0.22 and 0.74 of the height, the part of the picture where the heads stand. Whether each
of them lies on a head was not counted.

## Said as it is

- One row dresses every head of the room: the files of all of them name one stone. The back wall's heads darken
  with the right wall's. They stood darker than S09's before (90, 83, 68 beside 112, 105, 91) and stand further
  from it now (72, 66, 52). In S09 the back heads are the lit ones and the right wall's the dark ones; in the room
  as built the light falls the other way round. The light is not mine.
- The near head is still paler than S09's and more yellow (84, 72, 54 beside 65, 62, 55). The lower right head
  came about two thirds of the way.
- The row stands at the dark end my own cases allow. `tests/world/flooded-heads.test.ts`, the case "is a paler
  stone than the causeway's, a warm grey where that one is cool, and one that wears less moss and lichen", holds
  each share of the colour over twice the causeway's ([0.085, 0.105, 0.11]: over 0.17, 0.21, 0.22), red at the
  least blue, and moss01 under half the causeway's (under 0.4). A darker colour than that changes those lines:
  that would be a test line changed, for the lead to rule. It is not done.
- Two other ways to bring the right wall's heads down and leave the back ones, neither taken, neither in the
  heads' row: the room's light (not mine), or a way to wear a row by the part and not by the unit (code of mine and
  a new table of the look file).
- The moss's colour is one number for every surface of the build (surfaces.mossColour); it is not changed. The runs
  are longer and laid in full; they are dark green, not bright.

## Added

One case in `tests/world/flooded-heads.test.ts` ("stands at the dark end of that pale stone: little paler than the
room's walls, with deep hollows and its runs of moss laid in full"). Its four cases stand as written.

## Ran, at 45b0a024a with a clean tree

- `npx tsc --noEmit -p .`: rc 0 (tsc-raw.log).
- `node tools/parts.mjs --check`: rc 0 (parts-raw.log).
- The 45 files of tests/world, one by one: 45 rc 0, 431 passed, 0 failed, 138 s (cases-summary.txt, cases-raw.log).
  `tests/world/flooded-heads.test.ts`: 5 passed. Slow files: tests/world/lamp-follow.test.ts 15 s,
  tests/world/roofed-waters.test.ts 12 s.
- Main stood at 0b1baf1ec when the branch was pushed: nothing to merge in.
- The whole set of tests was not run.

## Stills and pairs, on this machine, not in git

- `out/work/flooded/heads-main.png`, `heads-t3.png` (the take before), `heads-d1.png`, `heads-d2.png` (this take).
- Unmarked pairs, 1878 by 525, 933 by 525 a side: `out/work/flooded/heads-d2.main-beside-take.png`,
  `out/work/flooded/heads-d2.take-before-beside-take.png`, `out/work/flooded/heads-d2.take-beside-S09.png`.

## Disks

stills-summary.txt holds the figures written before each step. The least free on the work disk: 1,329 MB (trial
2's build), as counted. The memory disk stood at 2,965 MB.
