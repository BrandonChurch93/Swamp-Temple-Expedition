# The bed beside the causeway: one first-pass take by its script (n4119, n4121)

hero_second_builder, Dec 11, 2026. Asked by the deputy's notes n4119 (6:32 AM MT) and n4121 (6:33 AM MT), on the lead's word of 6:30 AM MT on row 9. Labels: MEASURED, STATED, UNKNOWN.

## First: what waits on the lead

HELD, not handed in for landing. One standing test line would have to move for the row to read built, so the row is stopped as n4119 says ("a standing line that would have to move stops the row: name the line and hold"):

- `tests/scenes/hero-waters.test.ts`, line 89: `expect(thing.standIn).toBe(true);`, in the case of line 84, "stands in the drawing once, the made file as a recorded stand-in at the base of the layout box".

Why it reads against the take (MEASURED): the bed's flag of a stand-in is the row's word (`readsStandIn` in `src/scenes/causeway/sample/head.ts`; held both ways by a standing line of `src/scenes/causeway/sample/bed.test.ts`, "carries the flag of a stand-in exactly while its row reads stand-in"). A row that reads built gives the flag false, and line 89 asks true. The two standing lines read against each other for a built row; I have changed neither. What the line would become is the lead's to say; I have written no proposal into the branch.

Everything else of the take is on the branch and green.

## The branch

- `agent/hero-bed-take`, head `134793ebdac860da4fd40396d36f5c3ef1762709`, one commit on main `2ef19f1c0`. Main has moved since to `ad22a5e4e` (batch 118); none of its files is one of mine but `tests/QUICK-SET.txt` (one line more); not merged, as n3955 lets a branch in hand stand.
- The script: `pipeline/blender/causeway/sample/bed_bake.py` on `agent/hero-bake`, commit `0906d3cbab176df6b84244a1c4db1fe3e2a0c498`, pushed before the take (6:47 AM MT). It imports `bpy`; that branch never lands.

## What a visitor gains

STATED, judged by no eye: the bottom seen through the water beside the paved way is no longer a smooth sheet with 14 plain boxes on it. The silt carries a baked normal map (small ridges of settled silt and grit, 1,024 texels over 18 m by 16 m), and the 14 stones are broken blocks with flat breaks and chipped faces (340 triangles, their own baked normal map of 512 texels). UNKNOWN: how much of it shows through the causeway's water; no picture was drawn or opened.

## The made files (MEASURED)

| File | Bytes | sha256 |
|---|---|---|
| `public/models/causeway/bed-beside-the-causeway.bed.glb` | 1749344 (262568 before) | `da17c2388ad02d5f15835bc0e0d9330b9976b6d9b1fac78a32d8edc9ac50a7c9` |
| `pipeline/blender/causeway/sample/maps/bed-beside-the-causeway.height.png` | 626635 (new) | `6a907a838b9ae8e0c0175fdf138d472a4614ac91818e444cf3d47a566caa1800` |

Inside the `.glb`, as the bake wrote them: the silt's normal map 1,192,399 bytes, sha256 `6711a5874e74c1134c58e203b33d9436a300c0eaef0dab7fff74712bc477bc97`; the stones' 280,982 bytes, sha256 `091973b104ef3d95c0ea1109006ce361bf314a90a0232a8b98645291d0cf2732`. Silt 9,224 triangles and 4,761 points (as before); stones 340 triangles and 631 points (168 and 336 before). The file is under the config's 10 MB for a hosted file.

A second run gives the same bytes: three runs of the script, 6:46 to 6:48 AM MT, 13 s to 14 s each, the `.glb` and the three maps alike (MEASURED by sha256). The first two were runs to see that the script holds; the third, from the pushed commit, is the take. No number was changed between them.

The script's own reading back of its maps, as numbers (no picture opened): at 4,000 texels the normal map's lean goes with the fine sheet's slope by 0.9103 and 0.9224 (1: wholly); the height map stands 0.00043 m off the fine sheet in the mean.

## The register

By the command alone (`npm run parts`); `parts/PARTS.json` is its writing. The unedited check (`npm run parts -- --check`, rc 0, `bed-take-n4119/parts-check.txt`):

```
hash  passes        causeway.bed-beside-the-causeway: 1 of its 1 made file(s) new or changed since the sums kept of its stand-in
parts: 9 stand-in, 337 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder. The register on disk reads as the lists give it.
```

So the row turns by the check; it is the test line above that stops it.

## Files changed, and the test files touched

11 files in the one commit: `ASSETS.md` (+1), `parts/PARTS.json` (by the command), `pipeline/blender/causeway/sample/RECIPE.md` (+35), `bed-bake.json` (new: the bake's 29 numbers, each with its note), `join_records.py` (+1 −1: the words of `bedsNote`, which said every bed is written by `bed.py`), the height map (new), the `.glb`, `public/models/causeway/models.json` (the bed's record and `bedsNote` alone differ, MEASURED by reading both tables), `src/scenes/causeway/parts.json` (the row), `src/scenes/causeway/sample/head.ts` (+8 −5, comments only), `src/scenes/causeway/sample/bed.test.ts`.

Test files touched: one. `src/scenes/causeway/sample/bed.test.ts`: 29 lines in, 0 out (MEASURED by `git diff --numstat`). Added: for a row that reads built, the row's script, branch and commit against the record's; a normal map of each skin inside the file; the height map against its record, and a cut copy of it told. No standing line of it moved, and its standing lines hold the new file as they held the old (5 cases of 5).

`head.json`, `bed.py`, `world/`, `config/`, `kit/`, `tools/` are not touched.

## Whether a floor or a solid the walk reads moves

None (MEASURED). The sums of everything the walk reads were taken twice in the same tree, once with the take's files and once with the same paths set back to main `2ef19f1c0` (`src/scenes/causeway`, `public/models/causeway`, `parts/PARTS.json`, `join_records.py`): `world.sources`, `world.table`, `world.systems`, `world.ground` and, within the ground, its 155 floors, 143 solids, 11 waters, 57 places and 19 ceilings give the same sha256 each, 10 sums of 10 (`bed-take-n4119/ground-on-take.txt`, `ground-on-main.txt`; the scratch case that printed them was removed and is in no commit). `world/layout.json` is not touched. The causeway's `head.test.ts` (48 cases, with its case of the unseen ground) is green on the take, and so is the case of `tests/scenes/hero-waters.test.ts` "is drawn and never walked: no floor and no solid of the walk, and it lies under the swamp water".

So near's causeway sample head bake does not go stale by this take.

## The runs (MEASURED; raw logs with WHO, HEAD, COMMAND, RC in `bed-take-n4119/`)

All on head `134793ebd`, tree clean.

- `tsc --noEmit`: rc 0.
- The quick list whole (`tests/QUICK-SET.txt` as this branch has it, 296 files, one command): 295 files passed, 1 failed; 2,829 cases passed, 1 failed, 1 expected fail, 2 skipped; 276 s; rc 1. The one red is the line named above, `tests/scenes/hero-waters.test.ts:89`. A search of each listed file for the words of a browser's start found none, the two page files named in n3955 and n4036 are not in the list, and no chrome process stood when I counted during the run (once); UNKNOWN beyond that whether a case starts one through a tool. Before the commit the same list was started once on the uncommitted tree to find the reds and stopped after 100 files (the same one red); that log is not handed in.
- The slow guards of the changed files, each alone:
  - `src/scenes/causeway/sample/head.test.ts`: 48 of 48, 18 s, rc 0.
  - `src/scenes/causeway/sample/fallen.test.ts`: 18 of 18, 27 s, rc 0.
  - `tests/core/whole-take-draws.test.ts`: 3 of 3, 126 s, rc 0.
  - `tests/scenes/near-held.test.ts`: 3 of 3, 137 s, rc 0.
  - `tests/core/ending.test.ts`: 9 of 9, 43 s, rc 0.
  How I chose them: the files of `tests/SLOW-SET.txt` that read the causeway's made files, its table, its rows or the gathered drawings. The other slow files read none of the changed files by my search of their text (STATED, not proven by a run).
- Not run here: `tests/core/page.test.mjs` (the slow list, 1,181 s). The take touches what the page loads (the bed's file and the causeway's table); a page run on my machine is barred, so it is the lead's or the deputy's to run.

## Disk

Free on `/`: 494 MB before the take and after it (the bake's scratch lay on the memory disk); least through the cases 434 MB (sampled every 5 s); 468 MB at the end. The 350 MB floor for runs was not neared. I stand under the 600 MB floor, as I said in mail141.

## What I did not do

No look round, no trial draw, no polish, no score, no picture opened, no page run, no paid call, nothing marked complete. `agent/hero-sheets` stays held. Nothing pushed to main.
