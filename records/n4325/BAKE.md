# n4325: the skin's bake (ASK 56), hand take 82: the hand-in

Hands builder, Dec 11, 2026, Mountain Time from the clock. The lead's word of 10:41 PM MT, word for word: "Yes, the three may go on the terms of ASK 53, after a listing shows nothing protected. Rule 10 holds through fetch, unpacking and bake; keep the archive off the memory disk."

NAMED FIRST:
- No kit sentence is bent and no test is changed or added. One row's data changed beside the bake's own files: `src/hands/parts.json`, the two rows of the hands name the bake's commit (`8dafc321` to `e64c7e15`), as `src/hands/draw.test.ts` holds them to `src/hands/model.json`.
- Beyond the marks asked for, MEASURED: in `src/hands/skin.json` the ring of the arm's end (`hands.<side>.arm.end`, 21 numbers a side) moved by at most 1.9 mm. The bones' turns open and shut, the hook and the grip are the same numbers.
- SAID PLAINLY: the three folders went at 10:50:51 PM MT, after the listing was on GitHub and its head mailed, and before the deputy's GO (n4329, 10:51 PM MT) reached me.

## Terms 1 to 4

- Read first: addendum 002, Part A, rule 5; addendum 004, rule 10.
- The listing: `LISTING.md` beside this file (head `e604198ab`). Nothing protected in any of the three.
- The removal: `removal.txt`. Each by its own full path, `rm -r --one-file-system`, rc 0, 0, 0; nothing running; free before 1,218 MB (work disk) and 1,568 MB (memory disk), after 1,218 and 3,600.
- THE MIRROR AND THE SUM (the lead's ask, note n4363, point 2): the archive came from the mirror `https://mirrors.ocf.berkeley.edu/blender/release/Blender4.5/blender-4.5.17-linux-x64.tar.xz`; its sha256, by `sha256sum` run again at 11:27 PM MT, is `b7d09d1aa7c346fed1e56390e815dbf1589d47324734fbad9e2007fe75ca0b8d`, 377,826,816 bytes. The line it was held against was read at `https://download.blender.org/release/Blender4.5/blender-4.5.17.sha256` through the fetch tool (its answer marked as cached; my own curl to that address got 403), and by curl the same line stands at `https://mirror.clarkson.edu/blender/release/Blender4.5/blender-4.5.17.sha256` and at `https://mirrors.ocf.berkeley.edu/blender/release/Blender4.5/blender-4.5.17.sha256`. The deputy matched all 64 letters against its own read of blender.org's line (note n4354).
- TAKE 82 WAITS on its branch (note n4363, point 3): the marks do not read on the still, so nothing lands; the pair is kept.
- Blender: `blender.txt`. The archive `blender-4.5.17-linux-x64.tar.xz`, 377,826,816 bytes, fetched to `out/work/hands/blender/` on the work disk from the mirror `mirrors.ocf.berkeley.edu` (`download.blender.org` answers 403 to curl; its answer is kept at `out/work/hands/n4325/download.blender.org-answer-403.html`). Its sha256 `b7d09d1aa7c346fed1e56390e815dbf1589d47324734fbad9e2007fe75ca0b8d` is the same as the line of `https://download.blender.org/release/Blender4.5/blender-4.5.17.sha256`. Unpacked to `/dev/shm/blender-4.5.17`: 1,125 MB, 5,538 files, "Blender 4.5.17 LTS". Counted before each of the three steps; least free seen through fetch, unpack and bake: work disk 802 MB (661 MB in the still's draw after), memory disk 2,474 MB. The archive stays; nothing removed after.

## The bake

- Branch `agent/hands-bake`, commit `e64c7e15b63199e45afc82d616a07156852d7b4d` (on `06c2db594`; the hand's scripts there are the same bytes as at `8dafc321`, the commit of take 81). One file changed: `pipeline/blender/hands/proportions.json`.
- The numbers, old to new. Lengths are shares of the hand's length, 0.18 m (`hands.build.handSizeM[2]`); a mark's width at half its height is 1.665 x wide.

| key | old | new | old in mm | new in mm |
|---|---|---|---|---|
| `detail.knuckleWrinkle.wide` | 0.0045 | 0.007 | 1.35 at half depth | 2.10 |
| `detail.knuckleWrinkle.gap` | 0.0105 | 0.016 | 1.89 between wrinkles | 2.88 |
| `detail.knuckleWrinkle.count` | 5 | 3 | a run of 7.56 | a run of 5.76 |
| `detail.knuckleWrinkle.depth` | 0.0045 | 0.007 | 0.81 deep | 1.26 |
| `detail.knuckleWrinkle.crease01` | 0.45 | 0.7 | | |
| `detail.handVein.wide` | 0.012 | 0.016 | 3.60 at half height | 4.80 |
| `detail.handVein.height` | 0.008 | 0.012 | 1.44 high | 2.16 |

  `detail.tone.crease` stays 0.38. Each table has a `take82Note` with the old numbers and the word that asked for the change.
- On the film still, at the 3 points a millimetre taken in `records/n4307/BAKE-ASK.md` (1.3 at phone size), STATED by reckoning: a wrinkle 4.1 points wide before, 6.3 now (phone size: 1.8, now 2.7); a vein 10.8 before, 14.4 now (phone size: 4.7, now 6.2).
- The commands, as `src/hands/model.json` (`commands`) records them, from the root of the bake's tree (a sparse tree on the memory disk, 2 MB: `pipeline/blender/hands` and `config`), with Blender 4.5.17 LTS, the machine at rest (no test, no draw): `bake82.sh`, `bake.log`. MEASURED: the full hand rc 0 in 99 s, its mirror rc 0, the rough tier rc 0 in 18 s, its mirror rc 0; the take is 23 MB at `out/work/hands/bake82/`.
- The hand-in by the bake's own script: `python3 pipeline/blender/hands/handin.py <take>/model - <root> public agent/hands-bake e64c7e15`, rc 0. The things (the machete, the sheath, the lantern, the hooks, the disc, the idol) are left as the tree has them.

## The branch that takes it

- `agent/hands-skin`, on main `03d3dd398`: `10eea6615` (the files, the records, the register) and `09cbb0503` (the two rows of `src/hands/parts.json`, the register). Then `6840248f8fd1ff0fd5f3e97c83c8dc1309cdac3a` (one line of `src/hands/REPORT.md`), tree `b55d02ac98e00e84aa9d562ab91c6f5398584a76`: the head. 14 files against main, 128 lines in, 127 out. The still and the green run stand on `09cbb0503`; the head after it adds the report's line alone, and `npm run parts -- --check` is rc 0 on it.
- 13 files: the four hands' files (`hand-right.glb` 3,919,316 bytes, sha256 `ab4d77a6bee5a4fedc4ccd45572e3813bd2cd81d7697d8e93be51ffc65eb66a3`; `hand-left.glb` 3,919,316, `c48feec9883456af37f590cc05e65a7c522f32c36078322ea38181f0463cd925`; `hand-right.rough.glb` 995,616, `c1887cc84601591efc38d4c75e7f4b44a1af35b2c846bf2e1b9fee65cecaa5fd`; `hand-left.rough.glb` 995,620, `1486fbdc6c42cc34e8f9ecc64846719afcf7f55fa86b9fad94bf3b588f5fa71b`), the skin's four sheets, `public/models/hands/models.json`, `src/hands/model.json`, `src/hands/skin.json`, `src/hands/parts.json`, `parts/PARTS.json`. The skin is 37,562 points and 75,120 triangles, as it was.
- `npm run parts` rc 0; `npm run parts -- --check` rc 0: "The register on disk reads as the lists give it."
- Tests, the hands' 34 quick files (`../n4312/files.txt`): RED once at `10eea6615`, rc 1, 1 failed, 262 passed, 170 s, 11:17:05 PM MT (`quick-red-10eea6615.txt`, `quick-red-10eea6615-fail.txt`): `src/hands/draw.test.ts` held the rows of `src/hands/parts.json` to the record's commit. GREEN at `09cbb0503`, rc 0, 34 files, 263 cases, 123 s, 11:20:39 PM MT (`quick-green-09cbb0503.txt`). No test was changed and none added.
- NOT RUN by me on this head: the files that read the hands' files or records and stand outside those 34: `tests/creatures/alligator.test.ts`, `tests/creatures/spider-model.test.ts`, `tests/creatures/spider-rows.test.ts`, `tests/hands/route-hands.test.ts`, `tests/world/surfaces.test.ts`; and the slow files.

## The marks by measure

MEASURED from the files (`glbm.py` reads a file's points; each new point against the nearest old one, along the old skin's normal), `hand-right.glb` of main against the new one:

- Further than 0.3 mm outward of the old skin: 936 points; inward: 258. Further than 0.6 mm: 372 outward, 158 inward. Greatest outward 1.95 mm, greatest inward 1.04 mm. All of them lie on the hand (0.002 to 0.161 m before the wrist); the arm did not move.
- The skin's own tone (`_TONE`): darker by more than 0.05 at 356 points, paler at 109; the greatest darkening 0.26. Under 0.75: 1,875 points before, 2,045 now.

MEASURED on the film still of `hands.test` (`meas325.py`, `still-measure.txt`), the still of main `03d3dd398` (sha256 `ee702ee1589ac9c9b7eb5c6f5af1c39f9be808bf8cc705f3570b9fddf6500a99`) against the still of `09cbb0503` (sha256 `b361fc510d63b7643169f9e0eee3db5b53f58bb857cbe825b176bc5ed4d2697d`; rc 0, 987 s, 11:37:57 PM MT, `still-after.log`):

- 3,692 of 4,161,600 points differ by more than 8 of 255 (925 by more than 24).
- The back of the left hand, the cut (250,0)-(1050,620): 920 points differ by more than 8 (487 by more than 24, greatest 71). The fine light and dark on its skin (finer than about 6 points; rms of 255): 8.66 before, 8.68 after. Finer than about 16 points: 12.40 before, 12.42 after.
- The right fist, the cut (1385,639)-(2285,1530): 2,772 points differ by more than 8 (438 by more than 24, greatest 72). Fine light and dark: 13.11 before, 13.09 after; 18.53 and 18.51.
- The sheets, new against main: the height sheet differs by more than 4 of 255 at 43,597 of 4,194,304 points (1.04%), greatest 91; the colour sheet at 10,456 points (0.25%), greatest 25.

WHAT THIS SAYS, plainly: the marks are in the files (the skin moved, the height sheet changed), and on the still they still do not read. The fine light and dark of the skin is the same number before and after on both hands. By a look of mine at the two cuts at full size (no score; the deputy looks and scores): the knuckles' wrinkles and the veins of the hand's back are as faint as before; I can not tell the two stills apart at phone size.

What I think is left, for a ruling and not done: the colour's share is small (the colour sheet moved by 25 of 255 at most), and a vein has no tone of its own. A darker crease (`detail.tone.crease`, 0.38 today) is a number of `proportions.json`; a tone for the veins would be a change of `build.py`.

## The pair

Unmarked: nothing drawn on any picture, the pictures laid edge to edge (`pair.py`). On this branch beside this file:

- `hands.test.pair-phone.png`: 3510 x 658, 2,568,449 bytes, sha256 `50b72fa6169ea45f7cb3d44691c246647752f6c30c30a4dc0a31e494fcfcce44`
- `hands-test.pair-phone.small.jpg`: 1300 x 244, 93,428 bytes, sha256 `6a40984a654db935167fe81cc3b6c9eeadfe898c19996684167e67ac8410e577`
- `hands.test.back-full.png`: 1600 x 620, 541,633 bytes, sha256 `cd7e08b8827bc15cd80f9726425133e4f7f846147528b69ed755e2d8c9b5df92`
- `hands.test.fist-full.png`: 1800 x 891, 1,160,801 bytes, sha256 `af800e1b6f2dde12d6d95a69696937babcbb30a497ef4acb88c09edf16bf5239`
- The phone pair: T-A, before, after, each 1,170 points across. The back of the hand at full size: before, after, the cut (250,0)-(1050,620) of each still. The fist at full size: before, after, the cut (1385,639)-(2285,1530).
- On the machine: `/home/user/workspace/Swamp-Temple-Expedition/out/work/hands/n4325/` (the after still `hands.test.after.png`), and the before still at `.../n4312/hands.test.before.png`.
