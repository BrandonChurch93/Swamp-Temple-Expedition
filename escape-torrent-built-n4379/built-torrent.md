# Report 112: the built torrent of the escape, a made file by a plain script (notes n4379, n4392, n4399)

Written Dec 12, 2026, 1:47 AM MT (clock read at the push), by hero_second_builder. Nothing here is marked built, complete or passed. The row is not turned by me. The deputy looks and scores; my own look below is a trial only.

## The hand-in

- Branch `agent/hero-escape-torrent-built`, head `b9347526248c7e4af985ac79b10eadaa53a762ff`. It stands on the second take `a630ae9d6` and has main `7913246f1db215b079e4a1b4225a0048c141bd84` merged in (merge `acd5bc896`, never rebased).
- The made file: `torrents-through-the-side-walls-of-the-hall.glb`, in both sets (`public/models/escape/made/` and `public/models/escape/made/rough/`).
- Made new by `pipeline/generated/escape/torrents.py` from `pipeline/generated/escape/torrents.json` (numpy alone; no Blender, no paid call; `--dry` writes nothing). The bake run again at the head writes the same bytes (MEASURED: tree clean after it, `bake-b93475262.log`).
- Not the stand-in's file under another name (MEASURED):

| set | stand-in's file (on `a630ae9d6`) | this file |
|---|---|---|
| full, sha256 | `c14bb75c7c39d371…` | `35fb277cc93fe9931f7cf15b178edfe34aeef2c4b867e1eb3abfb03a72a7f474` |
| full, triangles, bytes | 157,504; 9,612,468 | 95,020; 5,008,632 |
| rough, sha256 | `b8f4fa1c9cd3a1ef…` | `f760db00223f5382…` |
| rough, triangles, bytes | 52,708; 3,287,428 | 29,402; 1,728,600 |

- What the file is: a wall has 6 sheets of water one over the other, two on each of the three arcs (2.95, 2.6, 2.25 m/s off the wall, then the pull: the arcs of the water in the air), each leaving the lip at a height of its own, each torn into 24 strands of unlike widths that hold together at the lip, with slits that open down the fall and widen to the floor; 40 short tongues thrown off the mass; 10 low round humps of churn. 112 pieces in each set. MEASURED (`measure-b93475262.txt`): thick 0.74 to 0.76 m at half the lip's height; nearest to the walker's way 0.472 m; top 2.993 m over the floor; every sheet comes down to within 0.41 m of the floor; the face points are the lips of the config.
- What a visitor gains: each wall's water leaves as one layered, streaked body on the same arcs as the flying water, torn toward the floor, in place of the stand-in's file.

## The flag: two lines that read against each other, named, not settled by me

- n4399 asks me to say "that it carries no stand-in flag". The file itself holds no flag, and its row in `models.json` holds none.
- The flag of a picture is counted from the row's state (`src/scenes/escape/made.ts`, `readsStandIn`), and the row `escape.torrents-through-the-side-walls-of-the-hall` still reads stand-in, because it turns "by the command alone and by the lead's yes, not by you". So each still's paper (`standIns`) still counts this part: 1. It stops when the row is turned.

## The case

- New file `tests/scenes/hero-escape-torrent-file.test.ts`: 0 cases before, 2 after. Case 1: the recipe's arcs are the config's (the first fall and the further falls), each slower than the one before. Case 2: in the full set and the rough one the file is the recipe's pieces (so many sheets a wall, each one piece from the wall's face at a height of its own; so many tongues; so many humps), on the recipe's arcs, to the recipe's extent (way clear, thick, foot gap, top), and four broken copies each go red.
- RED on the stand-in's file: `red-on-stand-in.log` (head `887ee7cd0`, the script and the case there, the file not yet made: 1 failed, 1 passed).
- Its line is in `tests/QUICK-SET.txt` (it takes 2.6 s), beside the line the deputy added for `tests/scenes/hero-escape-torrents.test.ts`.
- No other test file is touched. `cases-b93475262.log` (WHO, HEAD, COMMAND, RC 0): 9 files, 114 of 114: the new file 2, `src/scenes/escape/made.test.ts` 9, `torrents.test.ts` 8, `torrents-top.test.ts` 1, `escape.test.ts` 68, `tests/scenes/hero-escape-torrents.test.ts` 4, `tests/world/risen-water.test.ts` 11, `tests/world/flying-water.test.ts` 6, `src/scenes/landing/boat.test.ts` 5. tsc RC 0; `npm run parts -- --check` RC 0 (2 stand-in rows, as before).
- Not run by me: the quick list whole; `tests/core/page.test.mjs`.

## Cost, preview tier, 1280 by 720, view `escape.test` (seconds the page took to draw)

| what | seconds |
|---|---|
| main `7913246f1` (one still) | 162.714 |
| this head, still 1 | 159.101 |
| this head, still 2 | 156.239 |

No rise against main; the cap is 5 %. Earlier bakes on this branch cost more and were mended for it: the bake with 9 sheets a wall (`4bc4131df`) drew in 170.688.

## The pictures: unmarked, each still made smaller whole and laid beside another with a plain gap; sizes by code

- `escape-test.main-7913246f1-beside-take-b93475262.640.jpg`: 1292 by 360 px, 155,648 bytes.
- `escape-test.take-b93475262-beside-S13.640.jpg`: 1292 by 360 px, 152,498 bytes.
- `escape-test.take-b93475262-beside-S14.640.jpg`: 1292 by 360 px, 149,978 bytes. The take is the same still, from S13's place; I have no still from S14's place.

## My own look, a trial only

- It has: streaks along the flow, layers, the three arcs, no piece that reads as a square, feet that reach the water.
- It lacks, beside S13 and beside main's file: main's file reads as the fuller and browner body, with churn along its whole foot. This file is narrower, paler and stiffer: strands like combed rope rather than broken froth, and little churn at the foot. I would not say it stands nearer S13 than main's file does.
- What I would try next, if asked: a wider fan and broader strands near the lip, a browner body (less of the second tint), churn across the whole foot.

## How it got here (three bakes on the branch, each a commit)

- `24f6b096d`: first bake, 9 sheets torn by squares. Seen once: torn edges read as squares, feet hung over the water, pale.
- `4bc4131df`: strands with slits, humps for churn, less tint. Cost 170.688.
- `b93475262`: 6 sheets a wall, thinner feet; main merged in; the quick set's line.
- Two trial draws between them were made from a tree not committed (`trial2`, `trial3`, kept in `out/work/escape-torrent-file/` on my machine).

## Named for whoever merges

- `pipeline/blender/escape/RECIPE.md` tells the one who merges `agent/scenes-far-s13` to check that this glb "has the bytes it has on `agent/scenes-far-s13`". With this file landed that line no longer holds: the bytes are this script's. Not changed by me.
- `stone.torrents` in both `models.json` now tells sheets, tongues, humps, lips, arcs; the stand-in's keys (`torrents`, `jets`, `foam`, `footX`…) are gone. MEASURED: no code and no test reads them.

## Disks at the hand-in

Work disk 1,083 MB free; memory disk 2,162 MB.
