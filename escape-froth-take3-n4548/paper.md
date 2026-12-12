# Report 124. The falls' feet, take 3 prepared on a scratch copy (notes n4548, n4556)

Hero, Dec 12, 2026. Labels: MEASURED (by code on my machine), STATED (read or reckoned, not measured), UNKNOWN.
Nothing here is marked built or complete. The part stays a stand-in. No builder scores its own unit: the look below is mine and is not a score.

- NOTHING IS COMMITTED. `agent/hero-escape-froth` lies still at `3c68086737a0e9791dfef2fe9cf3c7a8a38a0c32`. Main is not merged in. The scratch copy is five changed files in the worktree where I draw (the two model files, their sums in the two `models.json`, `parts/PARTS.json` by `node tools/parts.mjs`), kept beside it under `out/work/escape-froth/take3c/` on my machine. Every raw log here says so in its HEAD line: "tree 5 file(s) not committed".
- No kit sentence bent, no test's proof changed, no case edited, no code, no number of config. No light, no air, nothing in `src/world/surfaces.ts`.

## Three scratch copies, one script

`foot-boil.py`, from main's two files, same points and triangles in the same order. In all three:

- The pieces of the file are found (points joined by triangles: 13,306 in the fine file). A piece that reaches over 0.70 m, a sheet of the fall or what flies above, keeps main's places, normals and tangents to the bit: 46,979 points of the fine file, 15,853 of the rough, MEASURED in the script's own print (`foot-boil3c.out`). The heaps and crumbs (10,528 pieces, 66,557 points) alone change form.
- Tint and the mask's blue stay by height as in take 2, so the sheets' hem keeps take 2's colour. Putting that back to main's too is one word in the script; I left it, since n4548 names places and normals.
- The heaps' new heights are eased toward their neighbours' (one line, RELAX passes), so a long triangle does not stand as a flat facet.
- The plan as take 2: z only, the same box in the two `models.json`; x untouched; 0.450 m from the walker's way as before. MEASURED.

| copy | what differs | foot's height mean (main 0.342 m) | highest | pale share (S13 3.66 %) | pale colour | frame (main 172.850 s) |
|---|---|---|---|---|---|---|
| 3a, `foot-boil-take3a.py` | n4548 to the letter: sheets back, heaps boiled as take 2, eased 3 passes | 0.313 | 0.851 | 4.93 % | 191 171 140 | 167.193 s, -3.27 % |
| 3b, `foot-boil-take3b.py` | heaps within 0.50 m of any piece that is not a heap raised by up to 0.30 m; eased 2 passes | 0.498 | 1.147 | 7.40 % | 192 167 129 | 173.300 s, +0.26 % |
| 3c, `foot-boil.py` | heaps within 0.40 m of where the two sheets meet the floor raised by up to 0.16 m, unevenly; eased 2 passes | 0.400 | 1.010 | 5.16 % | 191 169 135 | 170.322 s, -1.46 % |

Take 2 for comparison: 0.309 m, 0.876 m, 5.40 %, 191 171 140, 167.430 s. One draw each; the spread between two draws of one head is UNKNOWN.

`fold.py`, new: the angle between two triangles of the heaps that share an edge, weighed by the edge's length (`fold.out`; its three lines "a file" are 3a, 3b, 3c in that order). Share of the length folded over 60 degrees: main 15.2 %, take 2 13.7 %, 3a 9.8 %, 3b 6.7 %, 3c 7.1 %. Over 30 degrees: main 28.2, take 2 35.2, 3a 23.5, 3b 22.1, 3c 21.8 %. By the lead's word no number qualifies a mend here; these only say the folds are fewer than in take 2 and in main.

`where.py` (`where.out`): the two sheets meet the floor 0.88 to 1.77 m from the hall's middle line; heaps lie on both sides of that, 0.45 to 2.5 m out, half of them lower than 0.13 to 0.21 m in main, which is under the water (0.197 m) and under the eye (0.275 m).

## My look (not a score)

- 3a: no paper, no hard fold. But the heaps are low smooth banks at the outer ends, and each fall ends on the straight line again with bare floor before it: the reader's fault at the left foot ("the fall mostly ends on bare floor") stands at both feet.
- 3b: the heaps are far too big: pale drifts as high as a third of the falls. Not offered.
- 3c: pale rounded banks stand before most of each hem and break the line; no flat facet or hard fold that I see at this size. They read to me as pale drifts, snow or sand, more than as boiling froth: smooth, unbroken, nothing torn at the edge, nothing flying. The lead's word "neither copy yet reads as froth" may hold for this one too.
- STATED: these heaps are closed skins with long triangles (nine tenths of their edges under 0.115 m, the longest 0.351 m in the fine file). A skin can be heaped or creased; it cannot be torn or full of holes. Froth that is broken at phone size needs triangles of its own (many small torn pieces lying on and over the water), which is a new piece in the file, not a bend of this one.

## Cases on the scratch copy 3c

In the worktree that holds the copy and its built site, MEASURED, logs in `logs/`:

- `made.test.ts`, `torrents.test.ts`, `tests/scenes/hero-escape-torrents.test.ts`, `site-config.test.ts`: 25 of 25, RC 0 (`scratch3c-three.log`).
- The parts' six files: 90 of 90, RC 0 (`scratch3c-parts.log`); `node tools/parts.mjs` RC 0 (`parts-boil3c.log`).
- `tsc --noEmit`: RC 0 (`scratch3c-tsc.log`).
- Not run on the copy: the escape's group whole, `src/walk/person-coarse.test.ts` (no file of the walk, the layout or the colliders is touched), `tests/core/page.test.mjs`.

## Files here

`pair-3c/`, `pair-3a/`: take 2 beside the copy, the copy beside S13, 640 px each, unmarked (the file names say before and after: before is take 2). `stills/`: 960 px copies of 3a, 3b, 3c, unmarked. Scripts, their prints, `froth-*.txt` by the same code as reports 121 and 123, raw logs.

## Added after note n4578: the reading (not mine)

Neither copy rides; neither is committed or pushed. The deputy's reader, shown both copies, take 2 and S13 unmarked at phone size, put take 2 nearest (half sure), then 3a, then 3c. Its words as passed to me: 3c "like sand drifts or whipped cream, a solid"; 3a "only a low smooth pale lip, the falls just stop at the floor"; take 2 alone has broken, flecked white. `agent/hero-escape-froth` stays at 3c6808673. Mended in this paper: "0.14 to 0.21 m" read wrongly; `where.out` says 0.13 to 0.21 m.
