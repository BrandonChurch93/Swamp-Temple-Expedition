# n4445, point 3: the skin, the creases at the knuckles in the sheet alone

Written 4:02 AM MT, Dec 12, 2026, from the clock. Not scored by this unit: the deputy looks and scores.

## The one line asked first (answered 3:39 AM MT)

Take 82 (`agent/hands-skin` 6840248f8, bake `e64c7e15`) holds wider, deeper, fewer knuckle wrinkles and higher veins in the FORM and changes no nail. It is held by the deputy's n4363, point 3: its marks do not read on the still (fine light on the right fist 13.11 before, 13.09 after, STATED from my record of Dec 11). Main's hand (take 81) already has nails and creases, in form and sheet; they do not read at the phone's size. So the second way was taken: one mend in the sheet alone.

## The mend (hand take 85)

- Branch `agent/hands-knuckle` d058d8cbcab55ad1c517ff1eeda8ba17cce7bd52, one commit on `agent/hands-hood` 1a8283747.
- Bake `89076570` of `agent/hands-bake` (tip ddc9ddbca, a merge of the side line 60b66313, fdefe9b5, 89076570 that starts at take 81's commit 8dafc321, so the form is take 81's and take 82's form is not in the hand).
- `pipeline/blender/hands/proportions.json`, `skin.sheet.marks` alone: `crease` share 0.5 to 2.0, tint [0.62, 0.48, 0.44] to [0.38, 0.27, 0.24]; `wrinkle` stepM 0.0024 to 0.0048, wide01 0.2 to 0.5, deep 0.45 to 0.8, share 0.5 to 2.0. No number under `detail`, no bone, no number of the skin's own colour.
- Three takes were baked and drawn: 83 (shares to 1.0, step 0.0036, wide 0.35, deep 0.8) changed the still by 12 of 255 at the most; 84 (tint darker, step 0.0048, wide 0.5) by 29; 85 (shares 2.0) is handed in. 83 and 84 stay as folders, not handed in.

## MEASURED

The form, each hand's file against take 81's (the served file of 1a8283747): the same points, normals, sheet places, joints, weights, colours, tone and thin numbers, the same indices and the same JSON; ONE tangent number of 164,844 differs, by 0.0001 (take 84's files were take 81's byte for byte; the same one-number flip was seen before on the lantern). The two lighter hand files are take 81's byte for byte. The four sheets are new.

The phone's preview still of hands.test, 1360 by 765, the mean step of light between a dot and its neighbour (`/tmp/next/t445-step.py`), take 81 then take 85:

| box (x0, y0, x1, y1) | step before | step after | mean colour before | mean colour after |
|---|---|---|---|---|
| right fist, top joints (965, 545, 1045, 582) | 3.43 | 3.79 | 70.3, 50.5, 33.8 | 67.0, 47.7, 31.6 |
| right knuckle row (975, 585, 1075, 632) | 2.60 | 2.73 | 71.3, 48.6, 32.9 | 69.8, 47.5, 32.0 |
| left hand's back (270, 80, 380, 160) | 2.08 | 2.48 | 81.0, 55.6, 38.2 | 79.3, 54.1, 37.1 |
| left knuckles and fingers (300, 70, 420, 130) | 2.23 | 2.57 | 90.9, 69.4, 52.4 | 89.8, 68.4, 51.6 |
| right fingers' backs, the n4439 box (960, 600, 1060, 720) | 2.09 | 2.10 | 74.2, 51.8, 35.3 | 74.0, 51.7, 35.1 |
| left forearm (40, 260, 180, 400) | 1.70 | 1.70 | 85.9, 67.8, 52.6 | 85.9, 67.8, 52.6 |

The things the hands hold stand at 3.9 to 5.3 on the same measure (n4439).

## What it does not mend, said plainly

- The box I named in n4439 lies between the joints; no crease lies there, and it did not move (2.09 to 2.10). The skin between the joints is still smooth; that would be the skin's grain, which is not this mend.
- NAILS: no nail plate is in view in hands.test. Both hands are fists seen from the back with the fingertips curled under, so no nail could be shown or measured. The sheet has nail marks (plate, tip, moon, sheen) on every finger, untouched here.
- The step is small at the phone's size; the marks read as darker rings and lines at the knuckles, more in the close pair than in the phone's.

## Checks

On the tree that became d058d8cbc (run before the commit, on 1a8283747 plus the eleven changed files): tsc rc 0; `npm run parts` rc 0; `npm run parts -- --check` rc 0 (and rc 0 again on the commit); the quick set, 38 files, 377 tests passed, 111 s. Logs: `out/work/hands/n4445/`.

## Disk

Work disk 899 MB before the first bake, 824 after the tests (line 500); memory disk 2,383 (line 2,000). Each hand take wrote 23 MB (`out/work/hands/bake83`, `bake84`, `bake85`), each draw about 2. Nothing removed.

## Pictures (unmarked, before on the left, after on the right)

- `records/n4445/skin.pair-phone.png`: the still at its own size, the right hand (820, 440, 1240, 765) and the left arm (0, 20, 420, 345).
- `records/n4445/skin.pair-close.png`: the close, the right hand (880, 480, 1160, 760) and the left arm (0, 20, 420, 440), each drawn 560 wide.
- Stills: before `out/work/hands/n4439/trial-k177h.png`, after `out/work/hands/n4425/trial-b85.png`.
