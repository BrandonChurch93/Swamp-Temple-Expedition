# hands_quality_builder_two: notes

Branches (mine alone): `agent/hands-quality-two` (code), `agent/hands-quality-two-report` (pictures, papers), `agent/hands-quality-two-bake` (Blender scripts, never merged, never handed in).
Cut from: code `cd121b2a` (round 2's head, agent/hands-quality), report `6653406e`, bake `87cf192d`.

## Done

- Dec 12, 5:17 to 5:20 PM MT, setup proofs at `cd121b2a`, each alone, room read before each (all measured):
  - `npx tsc --noEmit -p .`: exit 0, 2.7 s.
  - `npx vitest run tests/hands/flame-row.test.mjs`: 2 of 2, 1.1 s.
  - `npm run build`: exit 0, 7.7 s.
  - `npm run still -- --scene world --view hands.test --tier preview --width 1280 --height 720`: exit 0, 119.7 s, sha256 `354e37120e20a2a8be704415b48d2fc3229c281881939f6a7fd47ab8a127d468`, mean 60.2 of 255 (not black).
- Blender 4.5.17 LTS fetched from the kit's mirror into the git-ignored `.tools/`, tarball's sum checked.

## Next

- Round 3 (the lead's mail 59, point 3 a): the mauve cast and flatter tin first, then rust too orange, the brass under the globe, the pitting and the tank's sheen, the flame a little too large. Round 2's shapes stay.
- Waiting on the deputy's word before any bake (asked 5:21 PM MT): which sheets may be handed in; the steel sheet of the carried tool is held, round 2's bytes stay.
- Then (59.3 b): the lesser turn of the hand on the lantern's ring, a pair of its own on round 3's head, on a side branch.

## 6:15 PM MT, Dec 12, 2026: the round's step handed in

- Done: one bake on `agent/hands-quality-two-bake` (head `67e394c05`), handed into `agent/hands-quality-two` (head `e08179883`); six files taken, four sheets kept as round 2's bytes; a second take for the lid's red. Paper: `PAPER.md`. Stills: `singles/` (the key is with the deputy).
- For the lead's ruling: the branch named in the hands' records (deputy's note n4751, way A); see the paper.
- Next: the lesser turn of the hand on the lantern's ring, a pair of its own, on a side branch from the round's head (`agent/hands-quality-two-turn`), never mixed into the round.
- Machine: a second checkout of `cd121b2a` stands at `/home/user/workspace/ste-r2` (for round 2's stills); scratch in `/home/user/workspace/hq2-takes`. Nothing removed.

## 6:33 PM MT, Dec 12, 2026: the lesser turn, a pair of its own

- Done: side branch `agent/hands-quality-two-turn` at `8d648f5d2` (one commit on the round's head, one file); pair and paper in `turn/`; PNGs and records now beside every single still.
- Next: wait on the deputy's word (the readers' lines; the lead's ruling on the record rewritten). Nothing lands before.
- Scratch kept: `/home/user/workspace/hq2-takes` (takes, counts, keys, the probe), `/home/user/workspace/ste-r2` (round 2's checkout). The code tree stands on the turn's branch; `git switch agent/hands-quality-two` for the round.

## 5:59 PM MT, Dec 13, 2026: the idol (the lead's ruling in the deputy's note n4811), ahead of the other hands work

- Asked: the idol follows the approved picture S12: small, grey stone, round head, seated, no crossed dark limbs across its front, no skull-like face, tucked in the roots.
- Found, MEASURED by the ids of the heart's own still on main `bd5306b05` (preview, 1280 x 720, tick 0, seed 1936): `hands.idol` 1,147 px, x 627 to 659, y 322 to 366, mean 55, 69, 50 of 255, face-on to the camera: a bowed head over two knees with dark stained hollows between, the mask. `heart.roots-round-the-idol` (the heart's part, not touched) 2,478 px, x 589 to 705, y 303 to 397, mean 48, 49, 37: three dark root arms that cross under and before it, the crossed limbs.
- Done: bake branch `agent/hands-quality-two-idol-bake` (from `agent/hands-bake` at `9b0d450e`; `0812b5bc` take k168, `22f465b6` take k169), code branch `agent/hands-quality-two-idol` (from main `bd5306b05`; `5592b85ef` the hand-in, `3a5f3c188` the parts list). The figure turned a quarter (side-on, facing picture-right as S12), seated 0.035 m aside inside its box, head round and raised, stone a mid grey; the idol's three files alone handed in.
- MEASURED after, same still: `hands.idol` 1,078 px, x 622 to 659, y 321 to 365, mean 83, 93, 78; the roots 2,531 px, their mean the same; 1,297 px of the frame differ, all inside x 622 to 660, y 321 to 366. The whole take does not move (41,394 ticks, the same sha256 of the take's file before and after).
- Take k168 (not seated aside) failed the heart's test of what is seen past the roots (0.757, 0.923, 0.795 of 0.8, 0.98, 0.85) and was not handed in; take k169: 0.858, 1, 0.953 (main: 0.878, 1, 0.92). The test is read, not changed.
- Two bakes the same bytes: the two sheets in four bakes of four; `idol.glb` in two of four (the other two differ in one or two TANGENT rows by 0.0001, the bake's own noise, as main's recipe does before my change: one of four).
- Tests run, each alone: `tsc` 0; `src/hands/built.test.ts` 8, `src/hands/draw.test.ts` 4, `src/scenes/heart/roots.test.ts` 8, `tests/core/papers.test.ts` 7: green. The whole round is the deputy's to run.
- Stills: five singles in `singles/`, each a PNG as drawn with its record unedited; the key is with the deputy.
- For the lead's ruling: the record names one bake branch for the hands, the tools and these things (way A, n4751); the kit's sentence "Idol stone, mottled green" is bent to grey; the idol's face turned from the file's +z to +x and the figure seated aside in its box.
- Not done: `out/look/hands-idol-close-preview.jpg` on the code branch still shows the idol before; the material's name still says green; the hooks and the disc are not of this take.
- Next: wait on the deputy's word. The lantern and the lesser turn still wait as before (n4784).
- Scratch kept: `/home/user/workspace/hq2-takes/idol` (every bake, the probes `see.py`, `seen.py`, `edit.py`, `merge.py`); the stills' own folder `out/work/idol` in the code tree. Nothing removed. A local tag `hq2-idol-first-try` and a loose commit `acf54c020` in the bake tree are not pushed and not needed.

## 6:58 PM MT, Dec 13, 2026: the lantern's flame and glass, one try in code (the deputy's notes n4848, n4856, n4858; the lead's rulings KK3, LL1, TT3)

- Asked: soft glow and halo, smoke stain at the top of the globe, reflections; the crack only if cheap. Code only, no bake, no sheet or model of the hands touched.
- Done: one commit on `agent/hands-quality-two`, `3bfde4992` (parent `e08179883`), pushed. New keys a row may leave out, read in `src/world/look.ts`, laid in `src/world/surfaces.ts`, set in the hands' own two rows of `config/look.json` alone: `soot01`, `sootM`, `sootRagM`, `sootColour`, `clearMirror01`, `lampHalo`, `lampHaloM`, `lampHaloUp`, `lampHaloUpM` (glass); `glowEdge01` (flame). One added test file, `tests/world/lamp-glass.test.ts` (13 cases), one added line in `tests/QUICK-SET.txt`. No test changed.
- The look builder (whose files look.ts and surfaces.ts are) was sent the commit; its yes or no goes to the deputy. Nothing lands before that.
- MEASURED, the hands' view (preview, 1280 x 720, tick 0, seed 1936), `e08179883` beside `3bfde4992`, both clean: 14,144 px of 921,600 differ, all inside x 273 to 396, y 422 to 561 (the globe). Top of the globe 74, 66, 53 to 47, 40, 33; round the flame 112, 99, 71 to 158, 135, 97; the whole frame's mean the same (73, 61, 47).
- MEASURED: the two lantern rows on this line do not hold main's numbers in eight standing keys (they hold the first builder's round 2, commit `b93db0cca`: glass colour, darkColour, rim01, clear01; flame colour, darkColour, glow, glowCore01). My commit changes none of them; the new keys were set by eye against the round 2 numbers, not main's.
- Tests run, each alone: `tsc` 0; 79 files green (all of `tests/world`, `src/hands`, part of `tests/hands`, `tests/core/look-gather`, `tests/tools/look`). Not run: `tests/hands/page`, `reading`, `reading-places`, `route-emulator`, `route-hands` (page tests; the hands' emulator tests I did run left 2,076 MB of scratch in `out/work/test-hands-*`, which took the work disk from 4,262 to 1,835 MB free).
- Still: `singles/frame-nd.png` with its record unedited; the key is with the deputy.
- Not done: the crack (not cheap: a drawn line by the shape's own place, under a pixel wide at preview). The flame is the same size and still a pale teardrop.
- BELIEF, what got worse: the globe's lower half reads a little milkier round the flame; the soot's streaks are regular and may read as a painted band; the flame's own outline is softened by the glow only, not changed.
- Next: wait on the deputy's word.
