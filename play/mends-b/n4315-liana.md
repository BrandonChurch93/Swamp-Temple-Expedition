# Mend b of n4263 point 4: the hung liana and the curtain's still sweep (n4315 point 4)

Written Dec 11, 2026, 11:12 PM MT (clock read just before). By scenes_near_builder. Nothing here is scored by me; nothing is marked complete.

No kit sentence is bent. No test's proof is changed. No test file is touched.

## Heads

- Branch `agent/scenes-near-mends`, head `e761ca24b1b697f8370bcaee38b06393a6b1984c` (pushed; MEASURED by ls-remote).
- Its commits since the reeds' head `54661511c`: `51fb2721f` (take 170), `681442161` (one sentence of REPORT-near set right), `b2da1d1d4` (merge of main `27ce076aa`, PARTS.json by npm run parts: unchanged), `e761ca24b` (take 171).
- Main moved once more at about 11:11 PM MT to `4bf39c647` (MEASURED by diff: kit/PROGRESS.md and kit/CLOCK.json alone). It is NOT merged in yet: a still was drawing from the worktree. It goes in with my next push.
- Bake branch `agent/scenes-near-bake`, head `0bf44f4016f6df1b85f3e85f8de8faec18dd1e83` (pushed): `36e232cb5` take 170 shapes, `39f458982` node-name mend, `0bf44f401` take 171.

## Files of the mend (against main, my lines only)

- `public/models/boardwalk/lianas.glb`: 22,112 -> 63,000 triangles; 1,527,336 -> 4,857,484 bytes; sha256 `2219b3a635b8b7dd84039751d157318a950002ace611ec4dfd40e992e301fb9b` (take 171).
- `public/models/boardwalk/vine-curtain-across-the-boardwalk.whole.glb`: 94,138 -> 94,108 triangles; 6,902,068 -> 6,899,868 bytes (take 170).
- `public/models/boardwalk/vine-curtain-across-the-boardwalk.cut.glb`: 108,240 -> 108,210 triangles; 8,750,768 -> 8,748,652 bytes (take 170).
- `public/models/boardwalk/models.json` +20 -20 (the three rows; the cut file's row takes the bake's rests of fall-17-single and fall-18-single).
- `parts/PARTS.json` by `npm run parts` alone (sums).
- `ASSETS.md` +2, `pipeline/blender/boardwalk/RECIPE.md` +2, `src/scenes/REPORT-near.md` +2.
- No test file. No line of the page's code. No config number.

## New numbers (bake's shapes.json, none in config)

- `liana.hungShape`: strands 3, radiusOf 0.62, tipOfBase 0.55, twist {turnsPerM 1.4, outOfGirth 1.05}, wave {m 0.4, perM 0.6}, bowM [0.15, 0.4], bowClearM 0.9, rings 80, segs 6.
- `curtain.sweep.winds.held`: {even 3}.

## What was run (raw logs beside this file; WHO, HEAD, COMMAND, RC in each)

- Gates on `e761ca24b`: tsc RC 0 (3 s); `node tools/parts.mjs --check` RC 0; working build RC 0 (4 s); the quick list whole RC 0: 317 files, 3,179 passed, 1 expected fail, 2 skipped, 308 s. Least free disk 1,424 MB. (`e761ca24b-raw-*.log`.) tests/tools ride in the quick list.
- Gates on `b2da1d1d4` (before take 171): the same counts, 316 s (`b2da1d1d4-raw-*.log`).
- The unit's five test files, `src/scenes/gate/vines.test.ts`, `tests/scenes/causeway-vines.test.ts` on take 171 laid: RC 0, 7 files, 49 passed, 7 s (`raw-boardwalk-171.log`). On take 170: first run RED on fall-17's rest before the row took the bake's rests (`raw-boardwalk-170-first.log`), second RC 0, 49 passed (`raw-boardwalk-170-second.log`).
- `tests/core/page.test.mjs`: this mend changes what the page loads (three model files). NOT run by me (n4303: the page file whole is not asked of me). My machine can run it (about 1,674 s).
- No slow file: the slowest thing is the quick list itself.
- Bakes: take 170 four times (the fourth laid: `bake-take-170.log`), take 171 twice (the second laid: `bake-take-171.log`, 22:55:06 to 22:55:33, RC 0, least free 1,599 MB). MEASURED by cmp: take 171 differs from take 170 in lianas.glb and its row alone; take 170 from take 169 in lianas.glb, the curtain's two files and their rows alone.

## The sweep on the bark, MEASURED by code (onbark.py; raw-onbark-169.log, raw-onbark-170.log)

Rays to the skin of the near trunk right of the break from 1,500 sampled corners of the curtain's whole file within 2.2 m of that trunk, 0.6 to 1.8 m over the water.

- Before (take 169): median 0.250 m out of the skin; 90 in 100 more than 0.05 m out.
- Now (take 170): median 0.008 m; 21 in 100 more than 0.05 m out; 16 in 100 more than 0.01 m under the skin. In nine of the twelve thirty-degree parts round the trunk every corner lies between 0.042 m in and 0.063 m out. The part 180 to 210 degrees: most 0.129 m out. The parts 120 to 180 degrees hold the place where the sweep leaves the bark, and the curtain's other vines.

## Pictures (unmarked; same view alligator.test, same tick 479, film tier, 2720 by 1530)

- The place, before and after, plain cut (rectangle 2200,0 to 2720,800): `liana-before-and-after-171-alligator.test-cut.png`, at phone size `...-cut-phone-844.png`.
- Before beside S02: `liana-before-alligator.test-beside-S02.png` (+ `-phone-844.png`). After beside S02: `liana-after-171-alligator.test-beside-S02.png` (+ `-phone-844.png`).
- Take 170's first look, kept for the record: `liana-before-and-after-take-170-first-look-cut.png`.
- Both stills share one content apart from the mend: the before on `54661511c`, the after on `681442161` with take 171's lianas.glb laid (the tree's public/ then equals the head's: MEASURED by git diff). Main's merge `27ce076aa` (config/look.json, roots) is in neither still. Stills: RC 0, 496 s and 497 s (`still-before.log`, `still-after-take-171.log`).

What I see in the cut (not a score): before, a straight pale pole across the trunk and a thin loop of wire standing off the bark. After, a rope of three strands that cross over each other, hanging in one slow curve; the loop is no longer seen against the bark. In take 170's first look the rope bent in straight runs with corners between and its strands lay side by side like a band: that is why take 171 was made.

Not drawn: the pair at `boardwalk.look` beside LOOK (a still there takes about 1,114 s). Offered.

## Two things that came with take 170 (told in ASSETS.md and REPORT-near.md)

1. Since take 167 the bake named the node of the curtain's cut file `still.001` (two files of one run had a node `still`). Main's cut file dates from Dec 4 and never had the fault. The script now gives each file's objects their own names before it writes.
2. The cut file's row takes the bake's rests of `fall-17-single` and `fall-18-single`: the row of Dec 4 held older rests (fall-18 moves about 1.7 m). The rows of takes 169 and 170 agree node for node.

## What a player gains

At the broken end of the boardwalk the vine that hung like a pole across the right trunk is a twisted rope with a slack curve, on all 19 hung lianas of the boardwalk; the curtain's still sweep lies on its trunk's bark.

## Next

Mend c (the gap crossing-right with a ragged rim): MEASURED on the laid canopy file, the gap is two whole cells of the far wall (1 m by 1.3 m each) that meet at a corner. A step without Blender on the file as it lies is written (not yet run); the bake's whole canopy is not laid. The before still at crossing.test is drawing.
