# The flooded room beside S09: the rings' green (a trial)

Written by the look's builder, Dec 12, 2026, 3:18 AM MT. Branch `agent/look-flooded-rings`, one commit
037c15f19da51f278af627b2d1e677f6ead23ce8 on main 0b1baf1ec424eef4c1cb5ad9ad8b0621ea4ae7fd. A stand-in: nothing here
says how the rings read. The helper looks and scores.

No standing test line is changed. No kit sentence is bent.

## The fault

The helper's note n4414, point 3: "the rings' bright green". The pull rings in the mouths of the room's carved
heads stood a dark, full green where S09's are a pale grey-green crust on old bronze.

## The mend, in config/look.json alone

Three numbers of the one row `surfaces.byName.green-bronze-ring`, each with a LOG line in its Note:

| number | main | the take |
| --- | --- | --- |
| colour | [0.2, 0.42, 0.33] | [0.42, 0.55, 0.5] |
| darkColour | [0.06, 0.07, 0.04] | [0.1, 0.12, 0.09] |
| metal01 | 0.3 | 0.15 |

STATED: the row is named by the room's four ring files alone. No code line changed. No water value, no light, no
air, nothing of the shaft, of the roof or of the heart. The heads' row is not on this branch: the stills show the
heads as main has them.

The case of `tests/world/surfaces.test.ts` that names the row holds as written (green leads red by over a fifth,
blue between, the hollows under half, duller than the brass, a part of a metal under a half, no light of its own).

## Added

- `tests/world/flooded-rings.test.ts`, 3 cases, and its line in `tests/QUICK-SET.txt` in its sorted place.
- Said ahead: that line sits after `tests/world/flood.test.ts`, where the line of `flooded-heads.test.ts` of the
  branch agent/look-flooded-heads-2 sits too. The second of the two to land meets a conflict in that file unless I
  merge main in first. One word and I do it.

## MEASURED

View flooded.test, preview tier (4 samples a pixel), 2720 by 1530. The pixels that differ between main's still and
the take's: 8,795 in the whole picture, nothing but the rings (`out/work/flooded/rings-diff.py`). Their median as
stored, main to the take:

| ring | main | the take |
| --- | --- | --- |
| back left | 37, 54, 35 | 72, 79, 60 |
| back right | 88, 88, 57 | 110, 106, 77 |
| in the water | 31, 43, 27 | 58, 62, 45 |

UNKNOWN: the same boxes of S09 are not measured; S09's rings stand elsewhere in its picture. One trial of numbers.

## Ran, at 037c15f19 with a clean tree

- `npx tsc --noEmit -p .`: rc 0 (tsc-raw.log).
- `node tools/parts.mjs --check`: rc 0 (parts-raw.log).
- The 45 files of tests/world, one by one: 45 rc 0, 429 passed, 0 failed, 141 s (cases-summary.txt, cases-raw.log).
  Slow files: tests/world/lamp-follow.test.ts 16 s, tests/world/roofed-waters.test.ts 11 s.
- The whole set of tests was not run.

## Stills and pairs, on this machine, not in git

- `out/work/flooded/rings-main.png` (main 0b1baf1ec), `out/work/flooded/rings-t1.png` (the take).
- `out/work/flooded/rings.main-beside-take.png`, `out/work/flooded/rings.take-beside-S09.png`: unmarked pairs, 1878 by
  525, 933 by 525 a side.

## Disks

stills-summary.txt holds the figures written before each step. The least free on the work disk: 1,343 MB (the
take's build), as counted. The memory disk stood at 2,965 MB.
