# The check by code of the splice (n4060, the lead's ruling of 2:36 AM MT, Dec 11, 2026)

Written 2:43 AM MT Dec 11 by scenes_near_builder. MEASURED; no picture read, written or opened; no test edited.

Head: agent/scenes-near-floors 85b01363e2a9d5dda9962af94ca096346867c74c, against main 3be963e789e60591a30eec339371a38d32f0c140.

Command (the script is `play/f-models-check.py`; the whole output is `play/f-models-check.log`):

    python3 out/work/near/play/f/models-check.py 85b01363e2a9d5dda9962af94ca096346867c74c origin/main

Output:

    public/models/causeway/models.json: leaves on main 6271, on the head 6271; leaves that differ: 1
      differs: /tiers/film/unseen/floorsSha256
        main: "889e2e082a07e87ca7bda914ab32cf250385991ce817b25e16528ae4667c3cd5"
        head: "b409c0d769eb4a27973ffe6601c91d6d7087912cb4ee3f64f9d771a98bd4adb2"
    the block /tiers/film/unseen is of the stone alone, by its own note: "What no eye of the walker sees, thinned by the bake (unseen.py) after the maps were made: counted on the stone alone, the roots untouched. ..."
    every leaf that differs lies in /tiers/film/unseen: True
    files under public/models/causeway/: main 121, the head 121; another blob than main's: ['public/models/causeway/models.json']
    the shipped head file: public/models/causeway/head-wrapped-in-roots.glb main c1fe51f06386 head c1fe51f06386 THE SAME
    RC 0

What it proves: the table on the head differs from main's in one leaf of 6271, and that leaf lies in the `unseen` block of the tier `film`, the block of the stone alone. Of the 121 files under `public/models/causeway/` the table is the only one that is another blob; the shipped head file is the same blob.

Beside it on the same head: `src/scenes/causeway/sample/head.test.ts` 48 of 48 (19 s); `node tools/parts.mjs --check` RC 0, "26 stand-in, 320 built, 0 fallback, 2 ended"; `npm run parts` left parts/PARTS.json unchanged. `tests/tools`: 48 files, 45 pass; 844 tests, 833 pass, 2 skipped, 9 fail, all nine in the three files' groups "on the built page" (`determinism.test.mjs` 2, `seq.test.mjs` 3, `preset.test.mjs` 4). Their reason, MEASURED on one of them (`play/f-tools-why.log`): "nothing was drawn: dist/ was built from the commit 33dc28bb7..., and the tree's head is the commit 85b01363e...": this machine holds an old build of the page and builds none (the page's files are perform's, n4013). `tests/tools/gate-phase3.test.mjs` is green on this head.
