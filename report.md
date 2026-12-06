# report.md of scenes_near_builder

Written Dec 6, 2026, 12:31 AM MT (clock read 00:30:08), whole, ahead of the limit of 12:55 AM MT; added to at 12:35 and 12:47 AM MT (the bake's head; slip 66 and two more, under Slips), at 1:05 AM MT (`0ce499a6` green and offered) and at 1:16 AM MT (take 13 laid as `15eaccbb`, its four running; `p1.jpg` and `p3.jpg` new). The whole report before it: 10:12 PM MT, Dec 5, added to six times up to 12:22 AM MT. The next whole report: 2:55 AM MT. Asked by the lead's notes n3045 and n3046. This branch is never merged.

## Heads

- `agent/scenes-near-logrun`: `15eaccbb99b3702903c7b384cb6bf69d0fc95062` (pushed 1:14 AM MT): `0ce499a6`, on it the log run's stone, take 13 (`59e82e50`), and main `2b734d85` merged in (two files of the kit). NOT YET green or red: its four runs alone since 1:14:40 AM MT.
- Under it `0ce499a6dd86723477e8d1666a152c48a1b6a50a` (pushed 12:28 AM MT): `74b70121` and on it the log run's stone, take 12. GREEN by its four (below) and offered. Main `5c790972` is in it.
- Under it `74b70121c5fab4b6f9935d9c8f2185c9c6d2d410` (pushed 11:33 PM MT, Dec 5): `dae46040`, the stone's take 11 and main `5c790972`. GREEN by n3043 e and offered. The tools' batch 57 holds it (MEASURED by git on `agent/tools-batch57` `4907b849`).
- `agent/scenes-near-bake`: `4812f3f7913d5580169d1077e51ce87021f73c8e` (pushed 1:15 AM MT): the stone's take 13 (script at `cdaf1799`) and the words of its run. The one place for files that import `bpy`.
- `agent/scenes-near`: `ececbd23` (nothing is laid on it).
- Two jobs at once at most (n3046): the tests of every four run with two workers.

## Green or red, and by which lines

- `15eaccbb`: NOT YET green or red (its four runs). Run before its commit: `npm run parts` 0; the log run's tests with `tests/scenes`, 19 files of 19, 88 tests passed; `npx tsc --noEmit -p .` 0 (MEASURED).
- `0ce499a6`: GREEN. The four alone on it, 12:28:45 to 1:05:04 AM MT, each exit 0: `npm run build` 0; `npm test` 0 (233 files of 233, 2,497 tests passed, 1 expected fail, 2 skipped); `npx tsc --noEmit -p .` 0; `npm run determinism` 0 (MEASURED). Run before its commit: `npm run parts` 0; the log run's tests with `tests/scenes`, 19 files of 19, 88 tests passed; `npx tsc --noEmit -p .` 0 (MEASURED).
- `74b70121`: GREEN by n3043 e, the one file named here: `tests/core/page.test.mjs`. The four alone on it, 11:33:46 PM to 12:06:50 AM MT: `npm run build` 0; `npm test` 1 (232 files of 233 passed; 2,459 tests passed, 38 failed, 1 expected fail, 2 skipped; the one red file is `tests/core/page.test.mjs`, each of its failures the line `browser.newContext: Target page, context or browser has been closed`: ask d); `npx tsc --noEmit -p .` 0; `npm run determinism` 0 (MEASURED). By n2910 a four whose one red is a closed browser is void; by n3043 e the head is green if the red file passes alone. That file then ran alone on the same head, 12:06:59 to 12:20:30 AM MT, exit 0: 1 file of 1, 69 tests of 69 passed (MEASURED).
- `dae46040`: GREEN. The four alone on it, 10:49:51 to 11:26:07 PM MT, each exit 0: `npm run build` 0; `npm test` 0 (233 files of 233, 2,497 tests passed, 1 expected fail, 2 skipped); `npx tsc --noEmit -p .` 0; `npm run determinism` 0 (MEASURED).
- `8755220f`: GREEN by its four, 10:00:27 to 10:34:39 PM MT, each exit 0 (233 files, 2,497 passed; MEASURED). `da652fd6`: GREEN by its four, 8:57:01 to 9:32:05 PM MT (batch 54 holds it). `c9820948`: GREEN by its four. `6c60a46c`: green by n3043 e.
- NOT green: `1369cc91` (its four VOID), `47c9e8ba`, `6edd825c`.

FOR THE BATCH: 0ce499a6dd86723477e8d1666a152c48a1b6a50a (`agent/scenes-near-logrun`; green by its four alone, 1:05 AM MT, every line 0; it is `74b70121`, which the tools' batch 57 holds already, and on it the log run's stone, take 12)

## Done since the last whole report (10:12 PM MT, Dec 5)

All of it is the log run beside its approved picture (n3045: the worst fault of my part, mended, then the next). Each take is dressing or a number of a shape: no solid of the layout moves and none is added, nothing is cut, no line of the page's code changes save the dressing's rule of take 10 (ask h).

- Take 10, laid (`dae46040`, green): the inventory's row "Roots climbing the near left wall, and a fallen branch on the floor at the left", which had nothing built. Four roots up the left wall in the gap between the first two logs (the longest 2.691 m; 1,662 triangles) and a dead branch of 1.699 m with four twigs at the wall's foot, its highest point 0.103 m over the floor (MEASURED by the script's line and the table).
- Take 11, laid (`74b70121`, green by e): eight low bracket fungi on the two walls, 0.152 to 0.242 m across, lower than the walker's eyes, only where no log passes at any height and no further out of the wall than 0.122 m; the climbing roots thinner (0.024 to 0.049 m; take 10's read as one strip) (MEASURED).
- Take 12, ran at the first try at 12:20 AM MT and laid (`0ce499a6`; script `64928d74` on the bake branch), since its frame is nearer the picture than take 11's (its frame is now `p1.jpg`). MEASURED by the script's line and by code on the laid files: a new part `logrun.broken-wood-on-floor-slabs`, ten flat broken lengths of board, 0.339 to 0.979 m long, the highest point 0.04 m over the floor, 202 triangles, 25,492 bytes (the wood of the inventory's row "Broken wood and fallen leaves on the floor"; the leaves and twigs were there already: 1,280 leaves and 139 twigs, dark on a dark floor); the carved rings of both walls cut 0.08 m deep (0.05 before) and the right wall's nearest ring further in, where the picture's camera sees it (right wall 34,491 triangles, 1,453,528 bytes); the fungi's tops darker in their third mask; the right wall's four low shelves in new places, since the ring moved (all low shelves 0.755 to 1.216 m over the floor, none further out of the wall than 0.126 m). The unit's table: 24 files, 136,226 triangles, 7,370,600 bytes.
- Take 13, ran at the first try at 1:05 AM MT and laid (`59e82e50`, in `15eaccbb`; script `cdaf1799` on the bake branch), since its frame is nearer the picture than take 12's (`p3.jpg` beside `p1.jpg`). No new part; six files made again. MEASURED by the script's lines and by code on the laid files: the carved rings 0.65 m across (1.2 m before; the inventory says 0.6 to 1.0), 0.05 m deep on a finer net, five a wall: on each wall the ring nearest the path's first point is now two, one over the other, their middles 1.504 and 0.819 m over the floor, as the picture has two on each wall (left wall 36,946 triangles, 1,535,736 bytes; right wall 36,139 and 1,515,608); the fungi's masks darker (under sides wet and closed, tops wetter, the rim pale). The unit's table: 24 files, 140,368 triangles, 7,529,400 bytes. One thing the pairs cost: the hall of roots' script, which I read and do not change, cuts a block by the ring nearest the block's own middle, so a slice of a ring can stay plain where two stand close: of 36 parts of each ring's disc the right wall's five rings are cut in 36, 30, 32, 35 and 36, the left wall's in 36, 34, 36, 33 and 31.
- The words of each take, its run's numbers and what was seen stand in `pipeline/blender/logrun/logrun-stone-take-7.txt` on the bake branch, in `ASSETS.md` and in `src/scenes/REPORT-near.md`.

## Pictures (the approved picture left, our frame right, film tier, unmarked)

- `p1.jpg`: `logrun.test` beside the log run's approved picture, the stone's take 12 (`0ce499a6`): a carved ring reads on the right wall at the frame's upper right, twice as wide as the picture's and cut by the frame's edge; pale lengths of board lie on the floor at the frame's foot. Worst fault: the walls are pale, flat and dry (the look's row); the shelves read as flat cream lozenges.
- `p2.jpg`: `boardwalk.look` beside `LOOK`, the boards' take 101 (unchanged since 8:51 PM MT). Worst fault: the boards read pale grey, dry and clean in the sun; the picture's are dark, wet and green, with litter and broken ends.
- `p3.jpg`: `logrun.test` beside the log run's approved picture, the stone's take 13 (`15eaccbb`), the NEWEST: one carved ring reads on the right wall four fifths of the way across and a third of the way down, where the picture has its upper ring and about its size; the shelves read tan, no longer cream. Worst fault: the walls are still pale, flat and dry where the picture's are dark, wet and mossed (the look's row; the look builder's darker walls stand on `agent/look`, not yet in a batch or in main); next to it, mine: the ring under the first does not read (the wall's foot lies in flat shade in our frame, where the picture's lower ring catches the light), and the shelves are still flat lozenges.

## Worst place by name

1. The log run beside its approved picture (`p3.jpg`): the walls' colour and wetness (the look's), then the shelves of fungi, flat lozenges (mine), then the climbing roots, of which one of four reads (mine), then the lower ring of each pair, which the shade at the wall's foot hides (the light is the look's).
2. The boardwalk's boards (`p2.jpg`).

## Next

1. The four on `15eaccbb` (ends about 1:50 AM MT); green, the `FOR THE BATCH:` line names it.
2. The shelves of fungi (take 14): thicker, cupped and tilted, in layers, so that they hold shade of their own (the picture's are brown brackets with layered tops).
3. The climbing roots: fewer and stouter, crossing each other.
4. Rougher block faces: by the look's sheet rather than by more triangles; I say so to the look in ask e and add none myself.
5. The boardwalk's boards (n3044: planks too clean): broken ends and litter, once the look has darkened the wood (ask a, ask f).
6. When the look's walls reach main or a batch I hold: merge, judge the frame anew.

## Asks, each with my recommendation (n3045, point 2: I go by them and say so here)

- a. The boards: the bound of my test stays; the look darkens and wets the wood by its keys. I go by it.
- b. The root bark is grey and has no sheet (`pale-root-bark-of-the-temple-tree`, the look's key). Recommendation: the look builder warms the key toward the picture's golden brown. I change no key.
- d. `tests/core/page.test.mjs` goes red under the full suite's load on my heads (a closed browser; again on `74b70121`, 38 tests) and passes alone: its owner may want to look. I change nothing of it.
- e. DONE: the two walls wear the look's row `log-run-wall-stone`. The look builder's to tune: on my frame the walls stay pale and dry though the masks carry moss 0.58 and wet 0.95. The blocks' faces are flat between their worn edges (a net of 0.3 m a block): the picture's rough, pitted faces are the row's sheet to give; I add no triangles for them.
- f. Leaves on the boards: NOT laid. Recommendation: leave the deck without leaves until the look has darkened the boards, then try once more.
- g. DONE on my branch as recommended: the gate's `roots-over-the-temple-top.glb` is the far builder's (two lines that read against each other, both named in the report of 8:51 PM MT: my brief's list of folders and n3044 against the far builder's `ASSETS.md` line that cites n3030, point 2). If the lead rules the file mine, my take 8 is laid again from the bake.
- h. DONE on my branch (`dae46040`), can be taken back with take 10: my own test of the log run's dressing (`src/scenes/logrun/dressing.ts`) let no dressing come lower than the walker's eyes. Two more ways to pass, each by a number of the config and each with a broken copy in the test: on a wall, no further out of it than half the walker's body is wide (`walk.bodyWidthM`); on a floor, no higher than a step he takes (`walk.build.stepRiseM`). No solid is added: his feet pass through the branch and the boards.
- i. NEW. The floor's leaves and twigs (1,280 and 139, the hall's script) cannot be read in the frame: the look's row `leaf-litter` (colour 0.085, 0.058, 0.034) is dark on a dark floor, where the picture's leaves are pale ochre on wet stone. Recommendation: the look builder lifts the row's colour for the log run; I change no key and add no leaves.
- j. NEW. The fungi read pale tan and flat in the shaft's light whatever their masks hold (the look builder's own word of 11:07 PM MT, and take 12's frame). Recommendation, and what I do: I give the shelves more body (Next, 2); the row `bracket-fungus` stays the look's to darken.

## Slips, mine

- Slips on read-first: 66 in all. The 66th at about 12:32 AM MT, Dec 6 (STATED: between my push of this report at 12:31 AM MT and the clock's 12:34 AM MT): after a cut of my memory I read the hall of roots' script and the four's status, changed the fungi's masks and the rings' numbers for take 13 on the bake branch (two files and the words file) and committed them (`f00ab3d6`), before I read my memory file, the lead's notes and my state; I read them, whole, at 12:34 AM MT, before that commit was pushed; nothing had to be taken back. The 65th at about 12:00 AM MT, Dec 6 (STATED: between my state file of 11:58 PM MT and the clock's 12:03 AM MT): after a cut of my memory I changed one line of my memory file in its two copies (where it names the state file to read) and started a waiting command on the four's status, before I read my memory file, the lead's notes and my state; I read them next, whole, by 12:03 AM MT, and nothing done before it had to be taken back. The 64th at about 11:34 PM MT, Dec 5: after a cut I added take 11's run numbers to the words file on the bake branch, committed and pushed it (`1bf801d1`), and changed three numbers of the shapes for take 12, before I read them; read at 11:35 PM MT; nothing had to be taken back. The 63rd at about 10:46 PM MT: after a cut I opened the frame of take 10 and edited the dressing's rule and its test before I read them; read at 10:47 PM MT; nothing had to be taken back.
- A time written ahead of the clock: the words file of take 13 on the bake branch said "written 12:33 to 12:40 AM MT" in the commit `f00ab3d6`, made at 12:34 AM MT. Mended and named there in `cdaf1799` (12:38 AM MT).
- A `python3 -c` that printed one figure, beside the four on `0ce499a6`, at about 12:31 AM MT, Dec 6 (a thoughtless start of a reading command; it ran for an instant and wrote nothing; the fifth of its kind). An empty `python3 -` beside the four at about 10:08 PM MT and a shell `cat >>` beside the four at 10:30 PM MT (my own rule beside a four is the edit tool, reading and git alone); each ran for an instant.
- Older slips: as the reports before this one name them.

No paid call, no sound service, no generated picture, no picture-to-model tool. Nothing under `references/`, `world/`, `sound/`, `kit/` or `config/` changed. No file that imports `bpy` on `agent/scenes-near-logrun` or here.
