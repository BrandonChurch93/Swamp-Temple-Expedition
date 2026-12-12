# Report 116: the boil's second and last take: round, soft, the fall's tan (notes n4450, n4456)

Written Dec 12, 2026, 4:13 AM MT (clock read at the writing), by hero_second_builder. Nothing here is marked built, complete or passed. The deputy looks and scores; my own look below is a trial only.

## First, what waits

- **By my look the take does not read.** On the unmarked pair at 640 across no piece of the boil reads as a square, and the dark ring of my first draw is gone; but the boil is a few soft tan dots at each inner foot, tan on the fall's tan, hard to find at all. It is not churned water thrown up. By n4450 point 2 and n4456 point 4 the boil ends there; the deputy judges on the pair.
- **a and b are written by me** (n4456 point 1), on this branch only: the corner mark in `src/core/standins.ts` and the one more name in `src/world/flying.ts`. Their diffs lie beside this paper for the engine and for the look: `standins.ts.diff`, `flying.ts.diff`.
- **The two red standing cases are unedited** and red as before: `src/scenes/escape/torrents.test.ts` (the case at line 166, red at 171 through 90) and `tests/scenes/hero-escape-torrents.test.ts` (the case at line 80, red at 82 through 55). Each holds 8 sources; the boil gives 10.
- Lines that read against each other, not settled by me: the title of the standing case at `src/scenes/escape/torrents.test.ts` line 373 says "wears one name of surface ... the fall and the spray alike". The fall and the spray do wear the one row. The boil wears that row's name with the mark `.soft` at its end, which the look answers with the row's own tone. The case is green as written (line 382 among its lines); whether its sentence is bent is the lead's to say.

## The hand-in

- Branch `agent/hero-escape-foot`, head `e69649671b62a67ef9f4a3d39cdf734c7a21691e`, two commits on main `0b1baf1ec424eef4c1cb5ad9ad8b0621ea4ae7fd` (the first take `59ebaf746f309e71ac153ed65a8e355cf13f4ea1`, then this one).
- What a visitor gains: little. A few soft round puffs of the fall's tan at each inner foot, in place of the first take's blocky patches; the spray at 320 a second a side in place of main's 425.
- The pair, unmarked, 640 across each: `escape-test.main-0b1baf1ec-beside-take-e69649671.640.jpg` and `escape-test.take-e69649671-beside-S13.640.jpg`.
- The stills were drawn from the tree that is committed (`git diff` empty after the commit; the build's log `build-trial4.log`, the still's `still-trial4.log`).

## What changed, file by file

1. `src/core/standins.ts` (+28, -1), **a**. The six corners of a particle's square are lifted out of `particleTriangles` as `PARTICLE_CORNERS`; `particleTriangles` reads them and writes the same numbers as before. `particleCorners(room)` gives, for each corner of each square, where it stands in its square (-1 or 1 across, -1 or 1 up); each source's mesh carries them as the attribute `corner`, laid once at its making. The drawer's own shader does not read them. MEASURED: `tests/core/standins.test.ts` 39 of 39 green as written.
2. `src/world/flying.ts`, **b**. One more name: a row's name with the mark `.soft` at its end (`SOFT`). `softRowOf` gives the row for such a name only where the row is in the look file and the whole name is not; `foam.soft` is no name. `flyingToneOf` answers it with the row's own tone, no new colour number. The material of a soft name lets light through, writes no depth, and its shader multiplies the tone's share by `1 - smoothstep(0, 1, distance from the square's middle)`: whole in the middle, 0 at the middle of each side, clear at every corner (`softShare01` is the same reckoning in code, held to the shader's line by my case). MEASURED: `tests/world/flying-water.test.ts` 6 of 6 green as written.
3. `config/showcase.json`, my own numbers under `units.escape.build.torrents` (n4352 c), each before and after:
   - `spray.perSecond`: main 425, first take 100, now **320** (192 in the air a side; main 255).
   - `boil.perSecond`: main none, first take 776, now **256** (**64 in the air a side** at `lifeS` 0.25).
   - `boil.surface`: first take `torrent-water`, now `torrent-water.soft`.
   - `boilNote` rewritten. `sizeM` 0.035, `lifeS`, `upMps`, `scatterMps`, `halfWidthM`, `overM` unchanged. The falls' pieces and their numbers untouched: 1,536.
   - The list: 1,536 + 2 x 192 + 2 x 64 = **2,048 of 2,048**.
4. `tests/scenes/hero-escape-boil.test.ts`: 6 cases (4 before). The boil must wear the fall's row by the soft name; broken copies (the plain row; `foam.soft`) are red in it. Two new cases: the look's soft name, its material and its shader's line; the drawer's corner marks against its triangles. It stands in `tests/QUICK-SET.txt` already (no new file).

## The count and the spray (n4456 point 3)

- The boil: **64 a side**, chosen by the still: at 64 the boil is already hard to find; 32 would halve it. No draw at 32 was made.
- The spray: **320 a second a side**, the most the list holds beside a boil of 64 (STATED by the sum above; 373 would go beside a boil of 32; 425 only beside a boil of 1).

## The cost

- MEASURED, one draw each, `pageDrawSeconds` of `escape.test` at preview, 1280 by 720: main 165.132; this take **168.275, +1.9 percent** (cap 5). My first draw of this take (depth written) 171.035, +3.6 percent. UNKNOWN: the spread between two draws of one tree; I did not draw one tree twice.

## The draws made: two

1. `trial3`: round and soft, but each piece wore a dark ring and read as a ball. My fault: the soft material wrote its depth, so the air was laid by the piece's depth out to the square's rim (STATED from the code; not measured apart).
2. `trial4`, the take: the same with no depth written. The ring is gone. This is the tree committed.

## My look, on the pair at 640 across beside S13

- No boil piece reads as a square. The small squares still seen in the falls are the falls' own sprinkle, untouched by the word.
- The boil reads as some eight to ten soft dots at each inner foot (counted by my eye on the crops, not by code), each 3.5 to 3.9 px across at 640 (MEASURED for the first take's size, unchanged), tan on tan. At four times the size they are soft puffs, nearer a ball than churned water. The crops, main left and the take right, plain, no line and no mark: `crop-feet-main-beside-trial4.png` (as drawn), `crop-leftfoot-main-beside-trial4.png` and `crop-rightfoot-main-beside-trial4.png` (four times; made by `crop.py`).
- MEASURED on the stills at 1280: the take differs from main in 1.31 percent of pixels, all inside x 369..914, y 362..719. Mean colour over those pixels: main 120.7 97.3 69.0; the take 121.5 98.3 70.2; S13 147.9 123.1 101.2. The feet are no paler than on main; S13's are.
- Why, as I read it (STATED): three bounds stand together. The fall's own tan against the fall (no contrast); a piece of 0.035 m; 64 a side within the list of 2,048. I change none of them without a word.

## The cases run

- `take2-group.log`: 33 files, 330 cases: 327 green, 3 red: the two standing cases above, and `src/scenes/escape/site-config.test.ts`, which wants the built site and has none in that tree. It is run in the tree that holds the build: `take2-site-config-in-P.log`: 4 of 4 green there.
- `take2-whole.log`: `src/perform/whole.test.ts`, 134 of 134 green in 606 s.
- tsc: RC 0.
- Not run by me: the quick list whole (n4377); `tests/core/page.test.mjs` (n3955), which runs beside every group that touches what the page loads, and this one does.

## Disk

- Free at the writing: work disk 981 MB, memory disk 2162 MB (its least during the draws 2,162).

## The heart's next fault, in words (n4450 point 4)

Against S12, on the take of `agent/hero-heart-leaf-row` `e24b7cc22`; no mend made, nothing changed.

- **The fault: the fallen leaves read as a carpet, not as leaves.** Where: the floor of the lowest third of the view (rows 480..719 of 720), most of all right of the stepping slabs and at the lower right.
- MEASURED, the take: the leaves' triangles, cast through the layout's camera, cover **37.6 percent** of that third; **87.2 percent** of those pixels lie in 35 joined patches of 400 px or more (the largest 36,655 px). Their mean colour is 78 73 46; the floor beside them 75 70 49: the leaves are the floor's own colour within 3 of 255 a channel.
- MEASURED, S12 (by colour: red over 90, red over 1.25 green, green over 1.25 blue): 6.1 percent of that third, mean colour 143 108 57; 4 large patches hold 60.2 percent of that and are, by my eye, the lit water and earth, not leaves; the rest, about 2.4 percent, is some 237 small patches, median 8 px: single orange leaves lying apart. By the same rule the take holds 0.7 percent.
- The two measures are not the same kind (triangles cast for the take, colour for S12); I say so and do not settle it.
- Whose: the leaves' row in `config/look.json` is mine. The laying of the litter (3,602 pieces, in the paving's made file) I do not carry as mine: UNKNOWN, the deputy's to say.
- Seen and not counted as this fault: the puddle before the altar (mine; it waits) is what S12 shows most there, a shallow lit water with slabs standing in it. A hunch dropped: dark gaps in the ground. MEASURED: the stones cover the plan wholly; the near-black pixels (12.7 percent of the middle against S12's 3.3) lie 92.9 percent on stones' tops, so that is shade, not mine to name here.
- The papers: `heart-next/leaves.py`, `leaves-e24b7cc22.txt`, `gaps.py`, `gaps-e24b7cc22.txt`, `dark.py`, `dark-e24b7cc22.txt`, and the plain pair `floor.take-e24b7cc22-above-S12.jpg` (the lowest third, the take above, S12 below, no line, no mark).

## Slips of mine this turn

- I printed rows of `config/look.json` at length once, and my boil note whole once.
- My first draw of the soft material wrote depth and cost a draw.

## Added 5:06 AM MT, after note n4463: main taken in, the follower's file run, the stills drawn again

Everything above was written at 4:13 AM MT on head `e69649671`, before note n4463 came (4:39 AM MT). The held mail was not sent at the note's coming: its point 3 asks for main in the branch before the next hand-in, so I took main in first and send one mail.

- **The head handed in: `efeb7e3d3bebb4e4beaffd49c7ea6ac78b776d3a`**, pushed to `agent/hero-escape-foot`: a merge (never a rebase) of main `fb5b1184659c51fa93558040646e75b254ef434a` into `e69649671`. No file of mine was touched by it; `tests/QUICK-SET.txt` merged by itself. Against main the branch differs in 7 files.
- **`src/walk/person-coarse.test.ts`, alone, on that head (n4463 point 2; the head touches `config/showcase.json` and the engine): 5 of 5 green in 301 s**, line 99 among them. The count and the three sums it holds: 41,158 ticks; inputs `b8a368bc4328c5fa91ca1eb94732bf3aa644f7f171390689cdde8a17a6529a42`; calls `f60dd14efed2ae956ef66439e82135b13cd6b75184270f5f9c44e395bd82051f`; stood `13e9fa01ad4788db60fca01fce39446834854593a62778272126e78599e1110f`. They are the numbers written in the file; the case that compares them is green; my log does not print them apart. Log: `merged/merged-person-coarse.log`.
- The other cases on that head, as before the merge: `merged/merged-group.log` 33 files, 327 of 330 green, the same three red (the two standing cases, unedited; site-config, which is 4 of 4 green where the build is: `merged/merged-site-config-in-P.log`); `merged/merged-whole.log` 134 of 134 green in 614 s; tsc RC 0.
- The stills drawn again, each from its own checked-out tree (`merged/chain3.sh`): main `fb5b11846` 166.570 s, the merged head 169.205 s: **+1.6 percent** (before the merge +1.9). MEASURED: each new still differs from its older one in 0.00 percent of pixels by more than 8 of 255; the pair's measures are the same to the last number (`merged/pair-merged.txt`). So my look above stands for the merged head; I did not open the new pair.
- The new pair, unmarked: `merged/escape-test.main-fb5b11846-beside-take-efeb7e3d3.640.jpg`, `merged/escape-test.take-efeb7e3d3-beside-S13.640.jpg`.
- Draws made for this take, all told: four (two before the merge, two after: main's and the head's).
- The heart's fault above was measured on `e24b7cc22`, which has landed since (batch 170); nothing in it was drawn again.
- A fault in my own record: the line of slips in `out/work/open-notes.md` says my boil note was printed "again in the hold"; it was my own mail's text that I printed, not the note.
- Free now: work disk 951 MB, memory disk 2162 MB (its least during these draws 2,162).
