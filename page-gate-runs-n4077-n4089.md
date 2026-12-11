# The page file's second machine: group two and the candidate (notes n4077 and n4089)

Written by engine_builder, 4:19 AM MT, Dec 11, 2026. Every number below is MEASURED on this machine unless it says STATED, UNKNOWN or NOT RUN.
Raw logs lie beside this paper in red-green/ (G-two-*, S-sheets-1-on-group-two.txt, G-three-*), with the three scripts that made them
(page-on-two.sh, page-on-three.sh, sheets-one-case.sh) and the change as a diff (look-sheets-2cab4b276.diff.txt).
In the copies the npm banner's at-sign is written "(at)" and the diff's hunk marks are written "(hunk ...)"; nothing else is changed.

## The recipe (perform's, as in page-on-main-n4039.md)

build --mode working (into /dev/shm), tsc --noEmit, the take whole, then tests/core/page.test.mjs whole by npm test with one worker, no switch,
no variable; then tests/core/site.test.mjs once. Differences here: no npm ci; the builds of both files go to memory (/dev/shm) by a link.

## 1. Group two (n4077): one red

Tree 920aca54718ebd03f3fdbcf1a8d3049c519b4710 (local, never pushed): main 9828fd4f8 + look e4d033a44 + tools 4392ca61a + hands bb3f422e4
+ far's site word 328a65d5c.

- build rc 0, tsc rc 0, the take rc 0.
- page file: 82 passed, 1 failed of 83, rc 1, 1047.69 s (3:27:34 to 3:45:03 AM MT, Dec 11).
- site file: 15 passed of 15, rc 0, 132.77 s (3:45:03 to 3:47:18 AM MT, Dec 11).

The red: "the world on the page > a look is given its part in the address, as npm run look -- --part gives it: the page draws the world for it
and the still says what the picture holds of the part", tests/core/page.test.mjs line 2077, "expected 0 to be greater than 0".

Cause, by code: the case takes the first row of the first unit that has a test view, landing.swamp-water-landing. Under look's head that row is
built by code as a sheet of water. The page's record of the part told pieces and models only; a built sheet is neither, so the sum was 0.
The page drew the part; the record did not tell it.

## 2. The mend (n4089 item 1, way (a)): agent/core-look-sheets 2cab4b2767396a59cdedb0a1624050375620dac3

Off main 9828fd4f8. The lead's word on it (STATED, n4091): YES, to land as batch 109 when this run and the deputy's trial are green on one tree.

- src/capture/interface.ts, 3 lines in, 2 out: the part's record gains "sheets" where the list names a built sheet, and leaves it out where
  it names none.
- tests/core/page.test.mjs, 15 lines in, 2 out: the record's shape allows "sheets"; the sum counts them; and a pin by the register's own
  row: a row built by code must tell sheets, no piece, no model and no stand-in flag; every other row must tell no sheet, and pieces and
  models must hold it by themselves. An empty part still fails on both sides.

This changes what an old case proves, by the lead's ruling. Still owed, after the candidate, as a commit of its own: one comment says a row
built by code is a sheet of water; not every row built by code is water.

Proof by the one case on group two plus the mend (tree 180285e46e2f08fc08f52d8cc5e9c8ae09fe344e, local): 1 passed, 2 skipped, rc 0,
145.21 s. NOT RUN: the same case on the branch alone, where the row is a stand-in (the other side of the pin).

## 3. The candidate (n4089 item 2): green

Tree c3dd967570edb76c3781f87f7716096433c7c507 (local head 848319f4f, never pushed), read again after the run: main 9828fd4f8 + tools 4392ca61a
+ hands bb3f422e4 + far's site word 328a65d5c + far's steps 090344659 + core-look-sheets 2cab4b276. No clash in any of the five merges.

- build rc 0; tsc rc 0; the take rc 0, 77 of 77 acts, 0 set-backs, 41152 ticks.
- page file: 83 passed of 83, rc 0, 1145.89 s (3:55:00 to 4:14:09 AM MT, Dec 11).
- site file: 15 passed of 15, rc 0, 216.53 s (4:14:09 to 4:17:48 AM MT, Dec 11); builds in /dev/shm (1,017 MB), none on the disk.

| | before | least | after |
|---|---|---|---|
| memory free, MB | 4,781 | 2,186 | 4,757 |
| disk /, MB free | 885 | 871 | 885 |
| /dev/shm, MB free | 1,609 | 1,444 | 1,608 |

Kills by the machine for want of memory during the run: none (the count read 3 before and 3 after).

Both files ran slower than on group two (page 1047.69 s, site 132.77 s). Cause UNKNOWN: no case's own time was compared.

NOT RUN on this tree: the quick list, the other slow files, npm ci.
