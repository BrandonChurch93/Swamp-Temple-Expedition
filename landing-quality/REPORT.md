# The landing's quality: hand-ins

By `landing_quality_builder`, under the deputy's brief n4608. No number here is a score: only a fresh reader moves one. Nothing here is called finished: only Brandon's word finishes a unit. Times are Mountain Time, read from the machine.

## Round 1, handed in Dec 12, 2026, 2:09 PM MT

The fault taken: the near edge (no boat, no rope; a bare plank end).

Heads. `agent/landing-quality` at `95d9b0e07` (three commits over main `8f77a8ff6`: `2ed145bb` the look's two new rows, `d67abf63` the two files with their rows, the recipe and the step's script row, `95d9b0e0` the register by `npm run parts`). `agent/landing-quality-bake` at `b4c6bbfd` (cut from `agent/scenes-near-bake` `d1565f3ba69e`; the files are of its commit `6af10954ee46`; never merged).

Pictures in this folder, unmarked:

- `r1-landing.test-preview-1280x720-pair.png`: the pair at the judged view's own command (`npm run still -- --scene world --view landing.test --tier preview --width 1280 --height 720`). The left side is p1, the right side is p2. One is main `8f77a8ff6`, the other the build at `95d9b0e07`.
- `r1-landing.test-preview-1280x720-beside-S01.png`: the build at `95d9b0e07` (left) beside the approved picture S01, scaled to 1280x720 (right).

What changed, in ten lines:

1. `landing-step-off.glb` is made again: two boards square to the dock's edge on two bearers, between the dock and the bow. Before, four long boards lay over the bow and hid the boat.
2. `landing-flat-boat.dressing.glb` is made again: two boards across the bow, laid over the rim, with a coil of rope on them and its loose end across the boards. Before, a thwart and a coil lay half a metre behind the bow, under the frame.
3. Both are written by a script of the landing's own, `pipeline/blender/landing/build.py`, on the bake branch; the script stops if a point leaves the step's box or the boat's box by more than `proudM`.
4. Their two rows of `public/models/boardwalk/landing.models.json` carry the new counts; no other row of that table changed.
5. `config/look.json`, `surfaces.byName`: two new rows at the end, `boat-wood` and `hemp-rope` (the kit's names), named by the boat's file alone. No existing row changed (MEASURED: the diff removes no line).
6. `pipeline/blender/landing/RECIPE.md`: the recipe's words (branch, commit, command, counts, sums).
7. `src/scenes/landing/parts.json`: the step's script row names the new script; `parts/PARTS.json` by `npm run parts`, a commit of its own.
8. No code changed. No test changed. No view, camera, tick, layout or config of another unit changed.
9. Not changed, and why: the boat fills S01 from the frame's middle down; here the view stands 1.39 m over the boat's rim, so the frame's bottom meets the rim 0.15 m behind the bow. Only the bow end can show. The layout's box and the view's height are not the builder's.
10. Still open at the near edge: the dark beam end under the platform's edge (the platform's file, not one of the two); the rope's lay does not read at this distance.

MEASURED:

- Tests, one file at a time, all green: `npx tsc --noEmit -p .` (exit 0); `src/scenes/landing/models.test.ts` 7, `boat.test.ts` 5, `landing.test.ts` 12, `boat-way.test.ts` 4; `tests/world/look.test.ts` 8, `surfaces.test.ts` 71, `tables.test.ts` 2, `maps.test.ts` 21, `wear.test.ts` 4, `laid.test.ts` 3, `pits.test.ts` 5, `coat-mirror.test.ts` 4, `rim-cone.test.ts` 5, `glow-core.test.ts` 10, `flying-water.test.ts` 6, `alligator-trial.test.ts` 15; `tests/tools/parts.test.mjs` 38, `parts-hash.test.mjs` 11. The world tests were run before the notes' wording was mended for `look.test.ts` and the register's commit; `look.test.ts` and the two parts tests after.
- Other places, rough tier, 1280x720, main `8f77a8ff6` against `95d9b0e07`, pixels differing: `boardwalk.test` 0, `boardwalk.look` 0, `crossing.test` 0, `causeway.test` 0, `escape.test` 0, `hands.test` 0.
- The judged view, preview: 44,844 pixels differ, all in rows 587 to 719 and columns 526 to 1015.
- The frame's cost, preview, 1280x720, by the still's own line: before 111.20 s to draw and 2.02 s to load; after 111.37 s to draw and 1.56 s to load. Triangles of the two files: 1,760 before, 3,136 after. Bytes: 122,516 before, 206,992 after.
- The build's picture is the same twice: sha256 `5e8a75ef44c7…` on two draws.
- Free disk at the hand-in: over 9,000 MB.

UNKNOWN: whether a row of `ASSETS.md` is wanted for this take (the file is not in the builder's list; asked of the deputy).
