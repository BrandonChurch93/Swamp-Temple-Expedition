# The bed's four terms: the paper asked by note n3614

Written 6:28 PM MT, Dec 9, 2026, by hero (a helper of the quality team), for the deputy and the lead. Asked by the deputy's note n3614 (6:11 PM MT, Dec 9): one paper for the lead's terms a, b, c and d of 6:05 PM MT. Nothing is mended in it, no value is moved, and no draw was made for it: every figure is read by code from files I held already or from git. Nothing here is marked complete, finished or passed.

The trees: before is `lead/batch16` `0dedd700020e2f990426081772fa338a505b4e10`; after is `agent/hero-bed` `2d8a7328a2158d6edb09bd6a9f1dff522b882c07` (two commits on it: `9e034fd8588e149fa4e32a88e25f8e822ce5f116`, the one cherry-pick of `8e20d747a63368aae1b03017a0f18d9b5b23fc84`, and the row's write); the water of look is read on `origin/lead/batch18` `11cefa86b19b91c6571a26c76e75ab182334b1a9`. The stills are the rough pairs of this afternoon (2720 by 1530), kept on my machine under `out/work/bed/` of the main clone, which git ignores; none was opened as a picture. The scratch scripts and their outputs lie in the same folder (`regrows.py`, `views.py`, `steps.py`, `sight.py`, `plan.py`, `mirror.py`).

Labels: MEASURED (by code, by me, today), STATED (read from a file's words), UNKNOWN.

## Term a: the method

The one line (STATED from the files, MEASURED where it counts): the bed is made by `pipeline/blender/causeway/sample/bed.py`, a headless script under `pipeline/` that reads the bed's box from `world/layout.json`, which is the method `kit/03-METHOD.md` line 111 plans for the places outside (the table's row at line 78 gives `causeway` the section "The places"; rule 54 is `kit/addenda/005-calls-of-the-night-sound-test-parts.md` line 167); the row's `madeOf` says `by` script, path `pipeline/blender/causeway/sample/bed.py`, commit `8e20d747a63368aae1b03017a0f18d9b5b23fc84`, and its `method` reads "The places".

Four things read against that line. I name them and settle none; whether rule 54 is met is the lead's to say.

- Line 111 says "headless Blender scripts". `bed.py` is plain Python and imports nothing of Blender (its own opening; `pipeline/blender/causeway/sample/RECIPE.md` line 577: "without Blender (it imports no `bpy`)"). The reason is a rule, not a choice of mine: no file that imports `bpy` goes onto `main` (`kit/PROGRESS.md` line 1046; `kit/addenda/004`, rule 13, line 79), and my brief forbids one on my branches.
- Line 111 goes on: "Then sculpted detail by script (...), baked to height and normal maps", and line 112: "Surfaces are generated and photographed data: colour, roughness, height and normal maps for each material (...). Never a shape or a pattern written in code". The bed has no sheet of its own: `RECIPE.md` line 579 says "No sheet of its own (the look's made grain)"; in `public/models/causeway/models.json` `maps` is empty and `mapsByFile` holds no row for the bed's file (MEASURED). Its silt wears the look's surface `silt-floor`, whose grain the look makes in code.
- Rule 54 itself: "A better technique counts as the opening of that file has it: logged in `kit/PROGRESS.md`, and its verification test passed." `kit/PROGRESS.md` on the bed's tree has no line that names `bed.py`, `mound.py` or a place made without Blender (MEASURED: 0 lines found).
- For comparison (STATED from the register of `lead/batch18`): the row `crossing.bed-under-the-crossing` reads built there by `pipeline/blender/boardwalk/build.py` of `agent/scenes-near-bake` `a914d6f4`, a script of the kind line 111 names.

What the bed is, for the reader of the line (STATED from `models.json`, `beds`): one file for every tier, `public/models/causeway/bed-beside-the-causeway.bed.glb`, 262,568 bytes, sha256 `745128a26b58e010c774c22340a7e5adc6cabe71326197b23fca0dbe21728eb6`; a sheet of silt over the plan of the layout's box (18 m by 16 m, 0.2 m tall), 9,224 triangles wearing `silt-floor`, and 14 broken stones, 168 triangles wearing `fallen-causeway-head-stone-pale-with-lichen`.

## Term b: the six changed judged views

Each of the six is UNJUDGED: no eye has judged the before or the after, mine included. No value was moved to bring them back. The files are the ones I hold; the paths are from the root of the main clone on my machine. The pixels' sha256 is the record's `pixelSha256` as listed in `out/work/bed/hashes.txt` (sha256 of that list: `4e8063e5c4dcb01df9f81b0962cf230a461b8c1c500d3df7711a8a3c85469816`).

Whether the open swamp's water of look lies in a view, by code. STATED from `src/world/outside.ts` on `lead/batch18`: the open water is one sheet at the water's height, reaching 300 m (`water.reachM`) about the middle of what the world covers, and the layout's own sheets of water at that height lie in it (lines 1181 to 1194); what batch18 adds to that one sheet is scum, floating leaves and their parting (uniforms from line 286; scum at line 389; the weed parts at line 409; leaves from line 414; `src/world/afloat.ts` new), with `scumFilm01` 0.5, `scumCover01` 0.2, `leafShare01` 0.1 and `partShare01` 1 in `config/look.json`. So wherever a px of a view is a water of the outside, look's water lies in it. MEASURED from the ids still of each view after the bed (rough, 2720 by 1530; a px counts when one part id alone can own its colour):

```
The waters of the outside at the water's height, by their ids in parts/PARTS.json of 2d8a7328a: landing.swamp-water-landing, boardwalk.swamp-water-boardwalk, crossing.swamp-water-crossing, causeway.swamp-water-causeway-left, causeway.swamp-water-causeway-right, gate.water-round-the-forecourt-left, gate.water-round-the-forecourt-right

boardwalk.test: UNJUDGED
  before: out/work/bed/before/boardwalk.test.rough.png | file sha256 3a0ead08ea8775b4b2536705beb3e0e94b9cd73a325a2d795124ae27945be9b3 | pixels sha256 8d209500c67bd907873f2fbd7a89d7678410487b61c2f725663980b6aeaa99ed
  after:  out/work/bed/after/boardwalk.test.rough.png | file sha256 faf300ddc62b049222d62760417ded1165e73f3686e46af5b7e7c1b1ebc23cc6 | pixels sha256 fe949cb3bd3a717e4b11452650730b9edd81882c03b17c7f5ecd71c852f221ff
  the open swamp's water in this view, by the ids still after the bed (px with one owner alone): 1888993 px of 4161600 (45.4 in a hundred): boardwalk.swamp-water-boardwalk 810384 px (0 of the changed); crossing.swamp-water-crossing 1053555 px (7680 of the changed); causeway.swamp-water-causeway-left 10297 px (54 of the changed); causeway.swamp-water-causeway-right 14572 px (355 of the changed); gate.water-round-the-forecourt-left 10 px (0 of the changed); gate.water-round-the-forecourt-right 175 px (0 of the changed)
  changed px of the pair: 8090; on the open swamp's water: 8089; elsewhere: 1. Both the bed and the water of look touch this view: YES, on those 8089 px

boardwalk.look: UNJUDGED
  before: out/work/bed/before/boardwalk.look.rough.png | file sha256 c4acf26d01dd4a8e9ddf591fd644adb769380c2442193fc6eb6d9129eddd0e6e | pixels sha256 e1be67b0e0e11229b2a74039416d52b45c52ff0e43b8180b1c075b91314ae8f7
  after:  out/work/bed/after/boardwalk.look.rough.png | file sha256 9a7951ba2294caab8a736da7d2a59faf3f401ea97b74ef882ccbacb2c24821a7 | pixels sha256 fb1bc48b8d04be22c88d83daa0eb8a9349028e7389e7bfae0c3b03c0a47c8dfd
  the open swamp's water in this view, by the ids still after the bed (px with one owner alone): 1254657 px of 4161600 (30.1 in a hundred): boardwalk.swamp-water-boardwalk 290509 px (0 of the changed); crossing.swamp-water-crossing 931805 px (8010 of the changed); causeway.swamp-water-causeway-left 13785 px (36 of the changed); causeway.swamp-water-causeway-right 17885 px (139 of the changed); gate.water-round-the-forecourt-left 348 px (0 of the changed); gate.water-round-the-forecourt-right 325 px (0 of the changed)
  changed px of the pair: 8185; on the open swamp's water: 8185; elsewhere: 0. Both the bed and the water of look touch this view: YES, on those 8185 px

crossing.test: UNJUDGED
  before: out/work/bed/before/crossing.test.rough.png | file sha256 8134a344b0b779ae13c5a384f03b7a737c41354f77c4896227de990d6def910f | pixels sha256 e0b4ed2ace145ff8e8a40bfa32e6fc7f0e64503981b45033184f2d1a0d233bc8
  after:  out/work/bed/after/crossing.test.rough.png | file sha256 d6e3b86be10f6f303fb5f9ef1c31fa1ae5b31a8c4196dd940907a938ce14d263 | pixels sha256 b3e4b1fc5d0f33e62f603b3f3dc87e66173ef77b4e8eeb3cb867d485e0a6b2fe
  the open swamp's water in this view, by the ids still after the bed (px with one owner alone): 1583199 px of 4161600 (38.0 in a hundred): crossing.swamp-water-crossing 1435021 px (52277 of the changed); causeway.swamp-water-causeway-left 53974 px (514 of the changed); causeway.swamp-water-causeway-right 94204 px (13536 of the changed)
  changed px of the pair: 66327; on the open swamp's water: 66327; elsewhere: 0. Both the bed and the water of look touch this view: YES, on those 66327 px

crossing.walker: UNJUDGED
  before: out/work/bed/before/crossing.walker.rough.png | file sha256 a189099ebd8ac7ba13492751b0863cedd2174f1ba5f7e15cdd70090f424d99f8 | pixels sha256 9301eaa42d4f9e8e8bd282576f097a53e0af801c7cfd21621404cf844da1e654
  after:  out/work/bed/after/crossing.walker.rough.png | file sha256 bbcb5479aaa385479ec5504a2d71ae98026d25c817a10018d88d2fe7dc337670 | pixels sha256 8989d84031cd2e4f23da62cbdf3ec615d35071c8e95c1d15232e54246a2509a2
  the open swamp's water in this view, by the ids still after the bed (px with one owner alone): 2151774 px of 4161600 (51.7 in a hundred): crossing.swamp-water-crossing 2144487 px (536 of the changed); causeway.swamp-water-causeway-left 7287 px (0 of the changed)
  changed px of the pair: 536; on the open swamp's water: 536; elsewhere: 0. Both the bed and the water of look touch this view: YES, on those 536 px

alligator.test: UNJUDGED
  before: out/work/bed/before/alligator.test.rough.png | file sha256 570be171b59aee4accea677ea1c9e6136bc46b67c74427f987c415eac22aece6 | pixels sha256 3e7eb42600e6fde01b3152ba58b00aa7219dd33af3ebc6fb26a730c1e2bff9a7
  after:  out/work/bed/after/alligator.test.rough.png | file sha256 d6791f2641f75ce9a78ac0df9b799737543c7cb6af6e3e68c5e3290b8fc75cb4 | pixels sha256 ddbda4fc56f0ec643e62848d6aa04d195742068a67696732d567573dcdea1eec
  the open swamp's water in this view, by the ids still after the bed (px with one owner alone): 2993647 px of 4161600 (71.9 in a hundred): crossing.swamp-water-crossing 2993647 px (23 of the changed)
  changed px of the pair: 23; on the open swamp's water: 23; elsewhere: 0. Both the bed and the water of look touch this view: YES, on those 23 px

hands.test: UNJUDGED
  before: out/work/bed/before/hands.test.rough.png | file sha256 87dc015b5944337638fb11c96db7fbd00df67607f4ad51dcc7fe6a55a99d50bd | pixels sha256 6176a0986d6a29a8d65f6e8f63c26c5370adfb9d8a8ac718c3e2c36e09657cc7
  after:  out/work/bed/after/hands.test.rough.png | file sha256 e9cc5565dd637477383c4d0178c485dcc17a0112d21ffab21254081d2159407f | pixels sha256 931bf6467557b5e004f2da8cf98a64467bccc1d3b4d815ff0f9c9137dc83dd80
  the open swamp's water in this view, by the ids still after the bed (px with one owner alone): 669054 px of 4161600 (16.1 in a hundred): landing.swamp-water-landing 129648 px (0 of the changed); boardwalk.swamp-water-boardwalk 326733 px (0 of the changed); crossing.swamp-water-crossing 204964 px (887 of the changed); causeway.swamp-water-causeway-left 844 px (3 of the changed); causeway.swamp-water-causeway-right 6478 px (83 of the changed); gate.water-round-the-forecourt-right 387 px (0 of the changed)
  changed px of the pair: 984; on the open swamp's water: 973; elsewhere: 11. Both the bed and the water of look touch this view: YES, on those 973 px
```

So: the bed and look's water both touch ALL SIX views, and they touch the SAME px: of the 84,145 changed px of the six pairs, 84,133 are px of the open swamp's water; the other 12 are 1 px of the bed itself (boardwalk.test) and 11 px of `boardwalk.vine-curtain-across-the-boardwalk` (hands.test), as my paper `bed-cause.md` has them.

Two things follow by code and are named, not measured. First: my after stills are of the bed's own tree, which does not hold look's water of batch18; on a merged tree those px are drawn by both. Batch18's last line of the water (line 442) lets what lies under the water through by `(1 - fres) * (1 - weed) * (1 - glint) * (1 - scum) * (1 - leaves)`: where scum or a leaf lies, less of the bed shows than in my after stills. By how much: UNKNOWN, no draw. Second: batch18 also turns `crossing.bed-under-the-crossing` to built (STATED from `src/scenes/crossing/parts.json` there); that bed lies under the crossing's water, which stands in all six of these views; what it changes is not mine and UNKNOWN to me.

## Term c: the 28 other rows of the register

MEASURED by `out/work/bed/regrows.py` on `parts/PARTS.json` of the two trees: beside the bed's row, 28 rows differ, every one `built` on both trees, and in every one the only values that moved are the sha256 sums the register keeps of the files a row names (`files/<n>/sha256`). No state, no name, no `madeOf`, no mark moved in them. Three files moved those sums; no row is left unexplained. The list, whole (the sums cut to twelve characters):

```
rows that differ beside the bed's: 28

GROUP: 1 row(s) in which the sum of exactly these files moved: pipeline/blender/causeway/sample/mound.py, public/models/causeway/models.json, src/scenes/causeway/sample/head.ts
  crossing.fallen-head-lying-in-the-water-left-of-the-steps | state built on both trees | files/5/sha256 b93bde8fb486 -> 597313936913; files/6/sha256 42ae4433c562 -> 9b45596b4ffa; files/7/sha256 046307b158b9 -> ce7e96dab743

GROUP: 27 row(s) in which the sum of exactly these files moved: public/models/causeway/models.json, src/scenes/causeway/sample/head.ts
  causeway.flight-step-1 | state built on both trees | files/6/sha256 b93bde8fb486 -> 597313936913; files/7/sha256 046307b158b9 -> ce7e96dab743
  causeway.flight-step-2 | state built on both trees | files/6/sha256 b93bde8fb486 -> 597313936913; files/7/sha256 046307b158b9 -> ce7e96dab743
  causeway.flight-step-3 | state built on both trees | files/6/sha256 b93bde8fb486 -> 597313936913; files/7/sha256 046307b158b9 -> ce7e96dab743
  causeway.flight-step-4 | state built on both trees | files/6/sha256 b93bde8fb486 -> 597313936913; files/7/sha256 046307b158b9 -> ce7e96dab743
  causeway.flight-step-5 | state built on both trees | files/6/sha256 b93bde8fb486 -> 597313936913; files/7/sha256 046307b158b9 -> ce7e96dab743
  causeway.flight-step-6 | state built on both trees | files/6/sha256 b93bde8fb486 -> 597313936913; files/7/sha256 046307b158b9 -> ce7e96dab743
  causeway.flight-step-7 | state built on both trees | files/2/sha256 b93bde8fb486 -> 597313936913; files/3/sha256 046307b158b9 -> ce7e96dab743
  causeway.flight-step-8 | state built on both trees | files/2/sha256 b93bde8fb486 -> 597313936913; files/3/sha256 046307b158b9 -> ce7e96dab743
  causeway.flight-step-9 | state built on both trees | files/2/sha256 b93bde8fb486 -> 597313936913; files/3/sha256 046307b158b9 -> ce7e96dab743
  causeway.flight-step-10 | state built on both trees | files/2/sha256 b93bde8fb486 -> 597313936913; files/3/sha256 046307b158b9 -> ce7e96dab743
  causeway.flight-side-wall-left | state built on both trees | files/2/sha256 b93bde8fb486 -> 597313936913; files/3/sha256 046307b158b9 -> ce7e96dab743
  causeway.flight-side-wall-right | state built on both trees | files/2/sha256 b93bde8fb486 -> 597313936913; files/3/sha256 046307b158b9 -> ce7e96dab743
  causeway.head-platform-left-wing | state built on both trees | files/2/sha256 b93bde8fb486 -> 597313936913; files/3/sha256 046307b158b9 -> ce7e96dab743
  causeway.head-platform-right-wing | state built on both trees | files/2/sha256 b93bde8fb486 -> 597313936913; files/3/sha256 046307b158b9 -> ce7e96dab743
  causeway.causeway-deck-paved-way | state built on both trees | files/6/sha256 b93bde8fb486 -> 597313936913; files/7/sha256 046307b158b9 -> ce7e96dab743
  causeway.kerb-left | state built on both trees | files/6/sha256 b93bde8fb486 -> 597313936913; files/7/sha256 046307b158b9 -> ce7e96dab743
  causeway.kerb-right | state built on both trees | files/6/sha256 b93bde8fb486 -> 597313936913; files/7/sha256 046307b158b9 -> ce7e96dab743
  causeway.plinth-of-the-near-left-head | state built on both trees | files/4/sha256 b93bde8fb486 -> 597313936913; files/5/sha256 046307b158b9 -> ce7e96dab743
  causeway.plinth-of-the-near-right-head | state built on both trees | files/4/sha256 b93bde8fb486 -> 597313936913; files/5/sha256 046307b158b9 -> ce7e96dab743
  causeway.near-left-head-wrapped-in-roots | state built on both trees | files/6/sha256 b93bde8fb486 -> 597313936913; files/7/sha256 046307b158b9 -> ce7e96dab743
  causeway.near-right-head-flat-disc-and-fringe | state built on both trees | files/6/sha256 b93bde8fb486 -> 597313936913; files/7/sha256 046307b158b9 -> ce7e96dab743
  causeway.plinth-of-the-far-left-head | state built on both trees | files/4/sha256 b93bde8fb486 -> 597313936913; files/5/sha256 046307b158b9 -> ce7e96dab743
  causeway.plinth-of-the-far-right-head | state built on both trees | files/4/sha256 b93bde8fb486 -> 597313936913; files/5/sha256 046307b158b9 -> ce7e96dab743
  causeway.far-left-head-wrapped-in-roots | state built on both trees | files/4/sha256 b93bde8fb486 -> 597313936913; files/5/sha256 046307b158b9 -> ce7e96dab743
  causeway.far-right-head-plain-brow-band | state built on both trees | files/4/sha256 b93bde8fb486 -> 597313936913; files/5/sha256 046307b158b9 -> ce7e96dab743
  causeway.fallen-head-in-the-water-left | state built on both trees | files/4/sha256 b93bde8fb486 -> 597313936913; files/5/sha256 046307b158b9 -> ce7e96dab743
  causeway.fallen-head-in-the-water-right | state built on both trees | files/4/sha256 b93bde8fb486 -> 597313936913; files/5/sha256 046307b158b9 -> ce7e96dab743

pipeline/blender/causeway/sample/mound.py: sha256 of the file itself before 42ae4433c562, after 9b45596b4ffa
public/models/causeway/models.json: sha256 of the file itself before b93bde8fb486, after 597313936913
src/scenes/causeway/sample/head.ts: sha256 of the file itself before 046307b158b9, after ce7e96dab743
```

By file and cause (MEASURED by `git diff 0dedd7000 2d8a7328a`):

- `public/models/causeway/models.json` (39 lines in, 1 out; moves all 28 rows, since every built row of the causeway and the crossing's fallen head name the unit's table among their files). Read as data, two keys are added, `beds` and `bedsNote`, and no other key's value differs: the table gains the bed's record. The one line out is the line of `stonesNote`, the last key before the new ones, which comes back with a comma after it.
- `src/scenes/causeway/sample/head.ts` (41 lines in, 1 out; moves all 28 rows, since each names the scene's file that places it). Added: the type `BedRecord`, `beds?` in the table's type, the functions `bedSolids`, `bedRecord` and `bed`, one line in `builtHeads` that adds the beds, two lines in `recordOfPart`; the one line out is a comment that now also names the beds. Nothing that places another part is changed.
- `pipeline/blender/causeway/sample/mound.py` (3 lines in, 3 out; moves 1 row, `crossing.fallen-head-lying-in-the-water-left-of-the-steps`, the one row that names `mound.py`). The function `glb` takes the generator's name as an argument with the default `"mound.py"`, so that `bed.py` writes its own name with the same function; the docstring says so. The mound's own file is not made anew and its bytes stand.

Outside the rows: the register's counts move by the bed's row alone (built 314 to 315, stand-in 31 to 30); in the bed's row the keys `state`, `madeOf/by`, `madeOf/script`, `standInSha256` and `files` differ (`out/work/bed/regdiff.out`).

This reads against the lead's word in n3392, "the register in that row alone": the state changes in that row alone, the file sums in 28 more, for the causes above. Named in my mail of 3:08 PM MT; the deputy compares on the merged tree.

## Term d: why 93 in one view and 1 in two

The one line (MEASURED by code, no draw, on a stated model): the built bed wears the named surface `silt-floor`, and a named surface under the water's top is made wet by the look (`src/world/surfaces.ts` lines 758, 934, 939: roughness 0.6 down to `wetRoughness01` 0.4; line 633: the sun's mirrored part whole), where the stand-in was the plain grey of roughness 0.95 with none of that (`uSfOn` 0, line 1622); the eye of `S03` in crossing.test sees the bed 6.0 to 11.2 degrees down and from 24.8 degrees left to 24.9 degrees right of -z, a span that holds the sun's own bearing (15 degrees high, 20 degrees right of -z), so the wet silt mirrors the low sun into that eye through the water (model: red 0.42 at the eye, against 0.005 from the stand-in), while the eyes of crossing.walker and alligator.test see the bed only 40.7 to 68.0 and 10.2 to 13.4 degrees LEFT of -z, away from the sun's mirror (model: 0.0001 and 0.0005), so there only the dull light differs (0.003 at most): a step of 1.

How far the model holds, MEASURED: in crossing.test 55,718 of the 55,719 changed px with a step over 7 lie where the model gives the wet silt's mirrored red 0.03 or more; 66,321 of the view's 66,327 changed px have a straight sight that meets the bed's top inside its plan; the largest step (93, at x 2216, y 1073: before 88 68 49, after 181 94 45) lies at x 5.27, z 18.96 of the bed, 16 degrees right of -z from the eye. The colour agrees: the step is red, then a little green, no blue, as the water's stain on what lies 1.00 m under it gives (red 1, green 0.22, blue 0.007 of the sun's 1, 0.7, 0.42). The same model gives boardwalk.test and boardwalk.look a mirror at their right edge (largest steps 16 and 12, MEASURED) and hands.test almost none (largest step 3).

The model, stated: the bed's top as one flat face at the top of the layout's box; the sun unshadowed; the mirrored part by the formulas the drawing library uses for a standard surface (roughness squared, 0.04 straight on); then the share a thing keeps under the water and its stain (`src/world/surfaces.ts` lines 1319 to 1324: 0.012 of its light at 1.00 m) and the share the water's top lets through (`src/world/outside.ts` lines 341 and 382: 0.54 to 0.77 here, no weed). Left out: the sheet's hollows, the made grain, the moss, the water's ripples, the weed, the fog, the sun's shadow, the tone curve. Its output, whole:

```
sun: to the sun [0.33, 0.259, -0.908] (15.0 degrees high, 20.0 degrees right of -z); strength 12, colour [1, 0.7, 0.42]; roughness: wet silt 0.4 (dry 0.6), stand-in 0.95; albedo (red): stand-in 0.25, wet silt at its lightest 0.0375

crossing.test: eye [-0.006, 1.171, 37.0], 2.37 m over the water, view 28.86 degrees high; px that are a water's in the ids still and whose straight sight meets the bed's top inside its plan: 349407; of them changed 66321 (of the view's 66327 changed px)
  the sight to those px falls by 6.00 to 11.21 degrees and is turned -24.8 to 24.9 degrees right of -z
  red that reaches the eye from the sun's mirrored part: wet silt largest 0.4236 (at x 2426 y 1040; sight falls 9.37 degrees, turned 20.0 right of -z), mean 0.06822; stand-in grey largest 0.00459, mean 0.002907
  red that reaches the eye from the sun's dull part: wet silt largest 0.00035; stand-in grey largest 0.00232
  px where the wet silt's mirrored red at the eye is 0.100 or more: 74883; of them changed 56981, with a step over 7: 53175; changed px of the view with a step over 7 that lie among them: 53175 of 55719
  px where the wet silt's mirrored red at the eye is 0.030 or more: 103999; of them changed 59554, with a step over 7: 55718; changed px of the view with a step over 7 that lie among them: 55718 of 55719
  px where the wet silt's mirrored red at the eye is 0.010 or more: 129348; of them changed 59569, with a step over 7: 55718; changed px of the view with a step over 7 that lie among them: 55718 of 55719
  px where the wet silt's mirrored red at the eye is 0.003 or more: 163178; of them changed 59569, with a step over 7: 55718; changed px of the view with a step over 7 that lie among them: 55718 of 55719

crossing.walker: eye [1.2, -0.55, 23.9], 0.65 m over the water, view 43.00 degrees high; px that are a water's in the ids still and whose straight sight meets the bed's top inside its plan: 138827; of them changed 536 (of the view's 536 changed px)
  the sight to those px falls by 8.23 to 17.78 degrees and is turned -68.0 to -40.7 degrees right of -z
  red that reaches the eye from the sun's mirrored part: wet silt largest 0.0001 (at x 2719 y 1189; sight falls 17.77 degrees, turned -40.7 right of -z), mean 0.00007; stand-in grey largest 0.00058, mean 0.000491
  red that reaches the eye from the sun's dull part: wet silt largest 0.00045; stand-in grey largest 0.00297
  px where the wet silt's mirrored red at the eye is 0.100 or more: 0; of them changed 0, with a step over 7: 0; changed px of the view with a step over 7 that lie among them: 0 of 0
  px where the wet silt's mirrored red at the eye is 0.030 or more: 0; of them changed 0, with a step over 7: 0; changed px of the view with a step over 7 that lie among them: 0 of 0
  px where the wet silt's mirrored red at the eye is 0.010 or more: 0; of them changed 0, with a step over 7: 0; changed px of the view with a step over 7 that lie among them: 0 of 0
  px where the wet silt's mirrored red at the eye is 0.003 or more: 0; of them changed 0, with a step over 7: 0; changed px of the view with a step over 7 that lie among them: 0 of 0

alligator.test: eye [0.0, 0.95, 40.6], 2.15 m over the water, view 43.00 degrees high; px that are a water's in the ids still and whose straight sight meets the bed's top inside its plan: 767; of them changed 22 (of the view's 23 changed px)
  the sight to those px falls by 8.28 to 8.56 degrees and is turned -13.4 to -10.2 degrees right of -z
  red that reaches the eye from the sun's mirrored part: wet silt largest 0.0005 (at x 155 y 0; sight falls 8.56 degrees, turned -10.2 right of -z), mean 0.00038; stand-in grey largest 0.00176, mean 0.001607
  red that reaches the eye from the sun's dull part: wet silt largest 0.00030; stand-in grey largest 0.00198
  px where the wet silt's mirrored red at the eye is 0.100 or more: 0; of them changed 0, with a step over 7: 0; changed px of the view with a step over 7 that lie among them: 0 of 0
  px where the wet silt's mirrored red at the eye is 0.030 or more: 0; of them changed 0, with a step over 7: 0; changed px of the view with a step over 7 that lie among them: 0 of 0
  px where the wet silt's mirrored red at the eye is 0.010 or more: 0; of them changed 0, with a step over 7: 0; changed px of the view with a step over 7 that lie among them: 0 of 0
  px where the wet silt's mirrored red at the eye is 0.003 or more: 0; of them changed 0, with a step over 7: 0; changed px of the view with a step over 7 that lie among them: 0 of 0

boardwalk.test: eye [0.508, 0.55, 42.6], 1.75 m over the water, view 42.72 degrees high; px that are a water's in the ids still and whose straight sight meets the bed's top inside its plan: 90042; of them changed 8088 (of the view's 8090 changed px)
  the sight to those px falls by 3.98 to 6.93 degrees and is turned -22.8 to 20.5 degrees right of -z
  red that reaches the eye from the sun's mirrored part: wet silt largest 0.3925 (at x 2067 y 552; sight falls 6.49 degrees, turned 20.3 right of -z), mean 0.00660; stand-in grey largest 0.00457, mean 0.002539
  red that reaches the eye from the sun's dull part: wet silt largest 0.00026; stand-in grey largest 0.00172
  px where the wet silt's mirrored red at the eye is 0.100 or more: 523; of them changed 0, with a step over 7: 0; changed px of the view with a step over 7 that lie among them: 0 of 279
  px where the wet silt's mirrored red at the eye is 0.030 or more: 4812; of them changed 2568, with a step over 7: 243; changed px of the view with a step over 7 that lie among them: 243 of 279
  px where the wet silt's mirrored red at the eye is 0.010 or more: 14561; of them changed 7422, with a step over 7: 278; changed px of the view with a step over 7 that lie among them: 278 of 279
  px where the wet silt's mirrored red at the eye is 0.003 or more: 27465; of them changed 7469, with a step over 7: 278; changed px of the view with a step over 7 that lie among them: 278 of 279

boardwalk.look: eye [-0.032, 0.55, 46.0], 1.75 m over the water, view 31.07 degrees high; px that are a water's in the ids still and whose straight sight meets the bed's top inside its plan: 131082; of them changed 8184 (of the view's 8185 changed px)
  the sight to those px falls by 3.67 to 6.03 degrees and is turned -19.0 to 19.1 degrees right of -z
  red that reaches the eye from the sun's mirrored part: wet silt largest 0.3435 (at x 2308 y 775; sight falls 5.70 degrees, turned 19.1 right of -z), mean 0.00703; stand-in grey largest 0.00448, mean 0.002517
  red that reaches the eye from the sun's dull part: wet silt largest 0.00023; stand-in grey largest 0.00156
  px where the wet silt's mirrored red at the eye is 0.100 or more: 1537; of them changed 0, with a step over 7: 0; changed px of the view with a step over 7 that lie among them: 0 of 145
  px where the wet silt's mirrored red at the eye is 0.030 or more: 5764; of them changed 937, with a step over 7: 134; changed px of the view with a step over 7 that lie among them: 134 of 145
  px where the wet silt's mirrored red at the eye is 0.010 or more: 18855; of them changed 7224, with a step over 7: 145; changed px of the view with a step over 7 that lie among them: 145 of 145
  px where the wet silt's mirrored red at the eye is 0.003 or more: 36947; of them changed 7573, with a step over 7: 145; changed px of the view with a step over 7 that lie among them: 145 of 145

hands.test: eye [1.5, 0.95, 49.0], 2.15 m over the water, view 43.00 degrees high; px that are a water's in the ids still and whose straight sight meets the bed's top inside its plan: 43847; of them changed 973 (of the view's 984 changed px)
  the sight to those px falls by 3.93 to 6.20 degrees and is turned -14.2 to 8.4 degrees right of -z
  red that reaches the eye from the sun's mirrored part: wet silt largest 0.0054 (at x 2719 y 1019; sight falls 6.13 degrees, turned 8.4 right of -z), mean 0.00161; stand-in grey largest 0.00359, mean 0.002551
  red that reaches the eye from the sun's dull part: wet silt largest 0.00024; stand-in grey largest 0.00159
  px where the wet silt's mirrored red at the eye is 0.100 or more: 0; of them changed 0, with a step over 7: 0; changed px of the view with a step over 7 that lie among them: 0 of 0
  px where the wet silt's mirrored red at the eye is 0.030 or more: 0; of them changed 0, with a step over 7: 0; changed px of the view with a step over 7 that lie among them: 0 of 0
  px where the wet silt's mirrored red at the eye is 0.010 or more: 0; of them changed 0, with a step over 7: 0; changed px of the view with a step over 7 that lie among them: 0 of 0
  px where the wet silt's mirrored red at the eye is 0.003 or more: 5815; of them changed 946, with a step over 7: 0; changed px of the view with a step over 7 that lie among them: 0 of 0
```

The changed px of crossing.test laid by code on the plan of the bed's box, one cell a metre (numbers only; no picture was made):

```
of them changed, in hundredths (rows: z from 19-20 at the top, nearest the eye, down to 4-5; columns: x from -9 to 9):
z 19   28  28  11   9   0   0   0   0   0   0   0   0   0   1  53 100  97 100
z 18   26  30   6   4   0   0   0   0   0   0   0   0   0   0  22  97  96  99
z 17    9   5   6   2   0   0   0   0   0   0   0   0   0   0   1  68  81  85
z 16    0   1   2   0   0   0   0   0   0   0   0   0   0   0   1  47  77  88
z 15    0   1   1   0   0   0   0   0   0   0   0   0   0   0   0  24  70  71
z 14    0   5   2   0   0   0   0   0   0   0   0   0   0   0   0   4  58  90
z 13    1   2   0   0   0   0   0   0   0   0   0   0   0   0   0   4  34  90
z 12    1   1   0   0   0   0   0   0   0   0   0   0   0   0   0   0  18  73
z 11    2   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   6  74
z 10    1   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   5  54
z  9    3   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0  53
z  8    3   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0  33
z  7    4   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   5
z  6    1   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   1
z  5    0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0
z  4    0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0

largest step of a px in the cell (rows: z from 19-20 at the top, nearest the eye, down to 4-5; columns: x from -9 to 9):
z 19    1   1   1   1   1   1   1   0   0   0   0   1   1  64  78  80  65  47
z 18    1   1   1   1   0   0   0   0   0   0   0   0   0   0  93  74  67  57
z 17    1   1   1   1   0   0   0   0   0   0   0   0   0   0  63  70  60  67
z 16    0   1   1   1   0   0   0   0   0   0   0   0   0   0  34  61  58  69
z 15    0   1   1   0   0   0   0   0   0   0   0   0   0   0   0  40  61  69
z 14    0   1   1   0   0   0   0   0   0   0   0   0   0   0   0  41  58  56
z 13    1   1   1   0   0   0   0   0   0   0   0   0   0   0   0  27  49  52
z 12    1   1   0   0   0   0   0   0   0   0   0   0   0   0   0   0  33  46
z 11    1   1   0   0   0   0   0   0   0   0   0   0   0   0   0   0  26  44
z 10    1   1   0   0   0   0   0   0   0   0   0   0   0   0   0   0  22  45
z  9    1   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0  25
z  8    1   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0  27
z  7    1   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0  21
z  6    1   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   1
z  5    0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0
z  4    0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0   0
```

The step is large on the right, toward the sun, and 1 or 0 on the left and in the middle (where the paved way and the steps stand over the bed).

Unknown, listed for the quality round:

- The mirror's share. STATED from code: the water's mirror keeps what stands down to 0.12 m under the water's top (`water.mirrorKeepUnderM`; `src/world/outside.ts` line 1079), and the bed's top lies 1.00 m under it, so the bed itself is cut out of the mirror. What share of a changed px's step still comes by the mirror (a built model casts and takes the sun's shadow, line 1144; the stand-in's share of that is not measured) is UNKNOWN: it needs a draw of the mirror alone.
- The film tier. The six changed views were drawn at the rough tier alone. At the film tier only causeway.test and causeway.head were drawn before and after, and those two pairs hold the same pixels. Whether the six change at the film tier, and by how much, is UNKNOWN.
- Where the model and the stills part. In crossing.test 74,883 px have a model value of 0.1 or more and 17,902 of them did not change; in boardwalk.test 523 px and in boardwalk.look 1,537 px have 0.1 or more and none changed. Shadow, weed or fog may hide the mirror there; which: UNKNOWN.
- Whether a bed that mirrors the sun through 1.00 m of this water is wanted at all is a question of the look, not of code, and not mine to answer; no value was moved.
- On a tree that holds both the bed and look's water of batch18: all of the above, UNKNOWN.

## What stands beside this paper

`bed-cause.md` on this branch (commit `49c9955f395e92bfda005bca95bc6594ae775243`): which part ids own the changed px. The pairs stay on my machine (n3384). The uncommitted proof files in my proof tree stay uncommitted. The bed's branch is as it was: nothing pushed to it since 3:08 PM MT.
