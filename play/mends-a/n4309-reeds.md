# The reeds mended (n4263 point 4a, n4294 point 4, n4309): the hand-in in full

Written Dec 11, 2026, 10:14 PM MT (clock), by scenes_near_builder. No kit sentence is bent and no test's proof is changed: one case is added. Nothing here is scored by me. Nothing is marked complete.

## Branch and heads

- Branch `agent/scenes-near-mends`, head `54661511c04bc1dd1c267f6d7e0ddebde6d040a2` (pushed; MEASURED by ls-remote).
- Its commits over main `1d92cb6990ce6c7aafde7c5b4488446d7b83b88c`: `c0cd0827fd1bc8e99f06c7b491543ee68e7baf3f` (the mend), `2446b776e749fc17e4056631264e1f0a666f11e8` (merge of main 169445e41), `54661511c` (merge of main 8cc32a9a7, main's head at 10:14 PM MT). Merged, never rebased. `parts/PARTS.json` after each merge by `npm run parts` alone (RC 0, "unchanged" both times).
- The bake's script: `agent/scenes-near-bake` at `d83c9792f1a94c35fad2e6926a03d87a0c224acc` (pushed). Not merged anywhere. The bake's folder stays at `ste/out/work/near/bake/bw-169` (96 MB, git-ignored); of it only `reeds.glb` and its row went to the branch.

## Files of the mend (c0cd0827f over 1d92cb699; lines added, lines taken)

| file | + | - |
|---|---|---|
| public/models/boardwalk/reeds.glb | binary: 1,214,804 to 1,498,348 bytes | |
| public/models/boardwalk/models.json | 2 | 2 |
| parts/PARTS.json (by npm run parts) | 19 | 19 |
| ASSETS.md | 1 | 0 |
| pipeline/blender/boardwalk/RECIPE.md | 1 | 0 |
| src/scenes/REPORT-near.md | 6 | 0 |
| src/scenes/boardwalk/models.test.ts (the one test file touched; an addition) | 29 | 0 |

## What changed in the file (MEASURED)

- Before: 619 pieces, 17,332 triangles, sha256 10c7cb17...; every piece stands on a foot of two points: a flat sheet (`feet.py`).
- After: 839 stems in 74 tufts at the same 20 spots (the bake's log line `REEDS`), 30,204 triangles, 1,498,348 bytes, sha256 `c6138223233098ec6617848aded0c7e6e49d34f6ed2270a5b402d6219613a29e`; every piece has a ring of three points at its foot, least area within it 0.0000208 m2.
- Of the 76 files take 169 wrote, only `reeds.glb` and its row differ from take 168 (`cmp`).
- New numbers, all in `pipeline/blender/boardwalk/shapes.json` on the bake branch under `reeds.stems` (none in `config/`): tuftsPerSpot [3, 5]; tuftOutM [0.05, 0.35]; tuftLeanOfHeight [0.05, 0.45]; spreadM [0.03, 0.08]; tuftHeightGain [0.7, 1.25]; stemsPerTuft [8, 14]; radiusM [0.004, 0.008]; tipOf 0.12; taper 0.8; bendOfHeight [0.08, 0.35]; sides 3; steps 6.

## Pictures (all unmarked; in this folder of the report branch, `play/mends-a/`)

The place, before and after, same view, same tick, film tier, 2720x1530:
- `reeds-before-and-after-alligator.test-cut.png` (the plain rectangle x 1640..2400, y 0..680 of each still, before at the left; by `crop_pair.py`), and `...-cut-phone-844.png`.
- Before still: main 1d92cb699, sha256 68eb0603f8cdda3d6bdbe401d1f28ed49e2f4a3a100cd5f7ff808cdee89ca53e. After still: the mend's tree before the merges, sha256 422ff574a7b2a46d44243228eb5831dbd88f224958df8ab63c92c3bc7666993f. Both were drawn before main's new alligator model came in by the merge, so the two differ by the reeds alone.

Beside the approved pictures, by `npm run compare` (RC 0 each):
- `reeds-before-alligator.test-beside-S02.png` and `reeds-after-alligator.test-beside-S02.png` (`--key S02`), each also `-phone-844.png`.
- `reeds-after-boardwalk.look-beside-LOOK.png` (`--view boardwalk.look`; the judged state; still sha256 b27130a52020a5b2657ab03b3929ecc797ce90bbb78f979477f60841e7b3613e, 1,114 s to draw), also `-phone-844.png`.
- Phone size: fitted to 844 px across (a phone of 390 by 844 held across), by `phone.py`. No before still at `boardwalk.look` was drawn (19 minutes each): say the word and I draw it.
- The stills themselves (4.6 to 6.0 MB each) stay at `ste-pairs/out/work/near/mends/`; their records (`*.json`) are here.

What I saw, not a score: before, broad flat banded yellow cards in a fan; after, thin stems that narrow upward, in several tufts at different leans. They read thin, and a few are bright yellow.

## What ran (raw logs here, each with WHO, HEAD, COMMAND, RC)

| on | command | RC | counts | seconds |
|---|---|---|---|---|
| the uncommitted tree | npm test -- src/scenes/boardwalk/models.test.ts | 0 | 19 passed | 10 |
| 2446b776e | npx tsc --noEmit -p . | 0 | | 2 |
| 2446b776e | node tools/parts.mjs --check | 0 | | 1 |
| 2446b776e | npm run build -- --mode working | 0 | | 4 |
| 2446b776e | npm test -- the quick list whole (316 files, 45 of tests/tools) | 0 | 316 files passed; 3,151 passed, 1 expected fail, 2 skipped | 316 |
| 54661511c | npx tsc --noEmit -p . | 0 | | 3 |
| 54661511c | node tools/parts.mjs --check | 0 | | 1 |
| 54661511c | npm run build -- --mode working | 0 | | 4 |
| 54661511c | npm test -- the quick list whole (317 files, 46 of tests/tools) | 0 | 317 files passed; 3,176 passed, 1 expected fail, 2 skipped | 312 |

- The 2 skipped stand in `tests/tools/audiomap.test.mjs` (its own skips); the expected fail is the list's own.
- `tests/core/page.test.mjs`: the page loads this model, so it is named. NOT run on this head (the deputy's n4303, point 3: not asked of me). My machine can run it whole in about 28 minutes when the disk allows.
- No slow file was run. Slowest thing here: the still at `boardwalk.look`, 1,114 s; at `alligator.test`, 502 s.
- Free disk (MEASURED): least 780 MB in the first gate run, 733 MB in the second; floor 600.

## What a player gains

At the boardwalk's broken end the reeds by the water read as reeds: thin stems in tufts, in the place of flat yellow cards.

## Next, by my own list

The lowest thing left at the boardwalk: n4263 point 4b (major), the hung liana that reads as a straight pole and the curtain's still sweep that stands off the bark. Its script is written on the bake worktree, not yet baked.
