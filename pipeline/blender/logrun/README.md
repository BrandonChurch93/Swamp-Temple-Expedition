# The log run's stone: the recipe and its first take

Bake branch only (`agent/scenes-near-bake`); never merged into `main`.

## The recipe

    blender -b --python pipeline/blender/logrun/stone.py -- --out <folder>

`stone.py` runs scenes_far_builder's `pipeline/blender/roots/build.py` (merged here from `origin/agent/scenes-far-bake` `f73ae722`) as a file of this folder, with this folder's `stone-shapes.json`: the heart's shapes, `only` the log run's eight things, and no facing by name. It writes one binary glTF for each thing, a `rough/` set, and `models.json`.

## Take 1 (Dec 4, 2026, 3:49 PM MT, Blender 4.5.17 LTS), MEASURED from the run's log

| file | triangles | bytes | surface of the look |
| --- | --- | --- | --- |
| beam-between-the-piers | 228 | 13,524 | wet-wall-block-stone |
| floor-slabs | 6,063 | 332,184 | wet-wall-block-stone |
| left-wall | 11,288 | 638,668 | wet-wall-block-stone |
| right-wall | 11,711 | 661,704 | wet-wall-block-stone |
| roof-slabs-far | 1,364 | 65,080 | wet-wall-block-stone |
| roof-slabs-near | 3,308 | 152,076 | wet-wall-block-stone |
| wall-pier-left | 462 | 27,032 | ripple-ring-carved-stone |
| wall-pier-right | 408 | 23,568 | ripple-ring-carved-stone |

Together 34,832 triangles and 1,913,836 bytes. Laid on `agent/scenes-near-logrun` as `public/models/boardwalk/logrun-*.glb` with their table `public/models/boardwalk/logrun.models.json` (the key `units.logrun.build.models`). The `rough/` set is not laid.

## Take 2 (Dec 5, 2026, 7:16 AM MT by the log's file time, Blender 4.5.17 LTS), MEASURED from the run's log

The lead's note n2990 of Dec 5, 2026, 6:49 AM MT, point 4 b: the stone toward S06. Numbers of `stone-shapes.json` only, and one step in `stone.py`: `with_ring_places()` reads each wall's box from `world/layout.json`, turns the shares under `faces[].of.rings.at` into the rings' centres on the wall's inner face, writes a copy of the shapes beside the run and hands it to the hall's script by `--shapes`. The hall's script is not changed.

- Walls: courses 0.7 to 0.95 m high (take 1: 0.3 to 0.5), blocks 0.8 to 1.5 m long (0.5 to 1.1), joints 0.01 to 0.03 m.
- Rings: five rings, 0.1 m apart, 0.024 m deep, at four places on each wall (the log's `RINGS` lines name them).
- Point colours (`masksTake2Note`): wetter low and on the floor, more open faces, deeper joints, stain from lower down.

| file | triangles | bytes |
| --- | --- | --- |
| left-wall | 28,069 | 1,199,960 |
| right-wall | 28,635 | 1,229,224 |

The other six files keep take 1's triangles and bytes; their point colours change. Together 68,537 triangles and 3,042,648 bytes. Laid on `agent/scenes-near-logrun` at `35eaaf39` (merged head `ff59f3c8`).

Seen in the still at the film tier beside S06 (STATED): about four courses of large blocks, darker than take 1; the floor dark; the rings faint and mostly behind the logs from the view's camera. Not there yet: moss, stain, fungi, roots; the light of the view is the look's.

## Take 3: written, NOT RUN (Dec 5, 2026; no file of it exists)

`stone-shapes.json` holds its numbers (`facesTake3Note`): the walls' rings 0.05 m deep (take 2: 0.024), 0.12 m apart (0.1), full green in the grooves (0.7 before). `logs-shapes.json` holds the logs' take 14 beside it (`deepTake14Note`): the ropes' long run wet and deep, as the turns round the logs are since take 13. Neither is baked or laid: the crossing's fallen head went first (the lead's note n2990, point 5). Whoever runs them next: bake both, lay the stone, then the stone's rows, then the logs last, and look at the still beside S06 before anything is kept.

Take 3 and the logs' take 14 were run at 1:36 PM MT, Dec 5, 2026, from commit `d70d6952` and laid on `agent/scenes-near-logrun` as `4b9118ad`: see `logrun-stone-take-3-ropes-take-14.txt` beside this file, and the look beside S06 under `../boardwalk/looks/`.

## Take 4: written about 2:00 PM MT, RUN 2:41 PM MT, Dec 5, 2026

Beside S06 the floor was dry and bare and nothing hung in the roof's hole. `stone-shapes.json` now holds three blocks of the hall of roots' shapes, read by the hall's own script (`take4Note`): `litter` (leaves, heaps along the walls' feet and thin splinters, in the floor's own file as in the hall), `roots` (only what a root's tube reads; the log run has no root solid) and `holeRoots` (roots through the hole in the roof, ending 2.1 m over the floor at the lowest). `stone.py` runs the hall's script in two halves and folds the hole's roots into the made file of the solid `holeRoots.into` names (the near roof slabs): the page draws the log run's made files only in the place of a thing of the layout, and the unit has no row of dressing. That is a first pass and is named so to the lead; a row and a file of the roots' own are the next step. Not a line of the hall's script is changed.

It was written by hand while a test run held the machine, so it is not baked and no look of it exists. Whoever runs it: `blender -b --python pipeline/blender/logrun/stone.py -- --out <folder>`, lay the stone, then the stone's rows, then the logs last (take 14, commit `d70d6952`), then the frame of `logrun.test` beside S06.

The head the take is laid on (2:25 PM MT, Dec 5; MEASURED from the logs): `agent/scenes-near-logrun` `4b9118ad` (vines take 94, stone take 3, ropes take 14). Its four ran alone 1:51 to 2:19 PM MT: build 0, tsc 0, determinism 0, test 1 with 5 red of 2,411 in five files (`tests/core/page`, `tests/core/site`, `tests/hands/page`, `tests/hands/reading`, `tests/tools/preset`); the five files run alone since 2:19 PM MT and their result came at 2:40 PM MT: all five green alone, 107 of 107 (so the one failed assertion of the four, in `tests/hands/reading`, did not come again alone; by the lead's rule a failed assertion stays red, so the head is not called green here).

The run (2:41 PM MT, Dec 5; MEASURED from the bake's log): the bake ended with 0. Litter: 1,274 pieces, 140 twigs, 12 heaps with 716 leaves, in the floor's file (film tier 15,159 triangles, 1,004,364 bytes). Roots through the roof's hole: 23 made, 3 not made, the lowest 2.155 m over the floor, the longest 1.719 m, folded into the near roof slabs' file (4,610 triangles, 224,788 bytes). The walls are as in take 3. The unit's own tests on the laid files: 10 files, 59 of 59. The look of it beside S06 is judged in the page's branch, not here.

## Take 5: written 3:45 PM MT, Dec 5, 2026 (not run when this was written)

The lead's note n3043 (Dec 5, 2026, 3:31 PM MT), point a: "the log run's dressing row and the roots' own file". The shapes' `holeRoots` has no `into` any more, and `stone.py` folds nothing where it has none: the roots through the roof's hole stay a part of their own, as the hall of roots' dressing is, with a file of their own, and the script's table names them under `dressing` (the part, its name, the layout's entry it hangs from, its box). The near roof slabs' file is the slabs alone again. On the page's side (branch `agent/scenes-near-logrun`): `src/scenes/logrun/dressing.ts` draws the part after everything else of the unit, lower with the temple; `parts.json` has its row after the layout's rows; `logrun.test.ts` hands the part to `partsFaults` as the unit's own. No point and no solid of the layout moves, and none is added: the part carries no state, is never cut and stops nobody (`dressing.test.ts` holds its box over the walker's eyes).

The run (MEASURED, 3:47 PM MT, Dec 5, 2026, from the script's commit `30d2d75b450849dec060b5c427478e2f348e881c`): the bake ended with 0; 23 roots in a file of their own, `roots-through-hole-in-the-roof.glb`, 1,302 triangles, 72,976 bytes; the near roof slabs 3,308 triangles, 152,076 bytes; the laid table names 15 files, 130,229 triangles, 7,064,308 bytes. The unit's tests on the page's side: 11 files, 62 of 62. The still of `logrun.test` at the film tier has the same bytes as take 4's: the roots hang where they hung.

## Not made here (take 1; the logs and ropes are made by `logs.py` since)

The three spiked logs and their ropes: they stay stand-ins, posed by the walk's state. Nothing is generated by a service, nothing paid for, nothing downloaded.

## Takes 6 and 7 of the stone (Dec 5, 2026)

- Take 6 (8:14 PM MT, laid on `agent/scenes-near-logrun` as `c9820948`): the walls' blocks wider at the joints, worn rounder, a little back or forward of one another, more corners chipped. In words: `logrun-stone-take-6.txt`.
- Take 7 (written 8:28 PM MT while the four ran, NOT RUN when this line was written): bracket fungi on the two walls and rootlets under the two roofs, as dressing, made by `stone.py`'s own two functions after the roots through the hole (`wallFungi` and `roofRootlets` in `stone-shapes.json`). Four more parts of the table's `dressing`, each with a file of its own.
