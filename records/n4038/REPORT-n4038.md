# n4038: the ground's table and the round door's row (far, 2:15 AM MT, Dec 11, 2026, from the clock)

## Point 1: does the round end of 6b0963ac3 change what the walk's ground lists? NO (MEASURED)
A scratch node case (never committed; `zz-n4038-ground.test.ts` beside this file) makes the table as `src/scenes/causeway/sample/head.test.ts` line 1321 makes it (`groundText(world.ground, walk)`) and writes its sum:
- main 3be963e789e60591a30eec339371a38d32f0c140: sha256 e4f5918b2be467cabc5c353f226337eee078fb494a0b4b0326b38a0322fe8899 (38,436 characters; floors 155; solids 143), RC 0.
- agent/scenes-far-gap-round 6b0963ac39ced65d58873a085890b89a8c756a81: the same line, byte for byte (`cmp`), RC 0.
The round end and the ended side are handed by the escape's `moving()` alone. I did not run head.test.ts and did not touch it, its check or the bake.

## Point 2: gate.round-stone-door: the unedited parts check says relabel; the row stays
On a branch of its own off main 3be963e78 (`agent/scenes-far-door-row`, local, nothing committed, nothing pushed) the row of `src/scenes/gate/parts.json` was brought up: state `built`, made by `script`, the script named by rule 56 (branch `agent/scenes-far-bake`, commit `0417c2e2`, path `pipeline/blender/gate/stone.py`: the last line of ASSETS.md that names the file with main's bytes, line 675, take 60), `src/scenes/standins.ts` out of its files. `node tools/parts.mjs` (unedited) wrote the register, RC 0, and `node tools/parts.mjs --check` RC 0. The check's own line, both runs:

`hash  relabel       gate.round-stone-door: it is made by a script and none of its 1 made file(s) is new or changed since the sums kept of its stand-in; only: src/scenes/standins.ts`

and the count: `parts: 25 stand-in, 321 built, 0 fallback, 2 ended` (main: 26, 320).
By n4038 the row stays: both files were put back as main has them (the tree is clean on main's head); the edit is kept as `door-row.patch` beside this file. No picture, no pair.
What "relabel" means here (tools/lib/parts-core.mjs, line 569): made by a script, and no made file is new or changed since the sums the register kept while the row read stand-in. The door's file on main (sha256 c634f824..., 549,208 bytes) is the one the register already held for the stand-in row.
Had the row gone up, one test line would have had to move with it, named here and not moved: `src/scenes/gate/gate.test.ts` line 39, `const wordWaits = new Set([part]);` (the set of parts whose word waits; the door is its one member). The stand-in flag of the drawn file follows the row's state by itself (`readsStandIn`, src/scenes/gate/stone.ts line 69). I ran no test on the edited row.

## The reading test beside landings
read17 on main 3be963e78: RC 0, 2:04:59 AM to 2:12:40 AM MT.

## Logs
On agent/scenes-far-proof under n4038/: ground-main, ground-gap, row-parts-write, row-parts-check, read17 (each WHO, HEAD, COMMAND, RC).
