# n4296: the hand-in of the second look set of the hands

Hands builder, Dec 11, 2026, Mountain Time from the clock. Nothing is called finished here; the deputy trials and lands.

FIRST LINE: no kit sentence is bent and no test proves anything else than before: no test file is touched. Look's yes (8:33 and 8:34 PM) is on these rows with the first set's numbers; on the numbers the second set changed (the blade's `sheetTint` and `metal01`, the skin's `reliefM`, the glass's `colour`, `darkColour` and `clear01`) look's line was asked at 9:33 PM and is not yet had.

- Branch `agent/hands-look-r1`, head `0af1f83810e18a77f004927a50234428069bcbec`, tree `1737a8d7b2d4c5512c2dc2893b3e26e87f5ef45c`: a merge of main `203507b3da21120fb38cf3571ecc0c24191355c6` into the trial (`--no-ff --no-commit`, by hand; the merge of `config/look.json` went by itself, no line of main's lost: the file differs from main's in the hands' rows alone, read key by key by code).
- Against main: `config/look.json` alone, 220 lines in, 14 out. Test files touched: none. Files under `src/` touched: none.
- The rows, all of the hands' things:
  - `surfaces.byName.machete-steel`: `sheetTint` [1, 1.05, 1.35] (was [1.9, 1.9, 1.85]), `metal01` 0.5 (0.3), `roughness01` 0.35 (0.4), and their three notes;
  - `surfaces.byName.walker-skin`: `reliefM` 0.005 (0.0005) and its note;
  - `surfaces.lanternThroughByName.walker-skin`: `share01` 0.1 (0.3) and its note;
  - `surfaces.byName.lantern-flame`: `glow` 6 (2) and its note (the row is named by the hands' files alone, MEASURED by look);
  - three new rows, copies of rows other units wear too, each with one thing changed: `hands-lantern-tin` (`sheetTint` [0.45, 0.55, 0.5]), `hands-rusted-tin` (`sheetTint` [4, 3, 2.2]), `hands-lantern-glass` (`clear01` 0.75, `colour` [0.1, 0.095, 0.085], `darkColour` [0.05, 0.047, 0.04]);
  - `surfaces.wearByUnit.hands`: new: the hands' things wear those three rows in place of `lantern-tin`, `rusted-tin`, `lantern-glass`. The shared rows are not changed.
- Look's lines, word for word in `out/work/hands/PEER-look-2032-line.md` and `PEER-look-2034-line-corrected.md`: blade "yes to your three numbers as a try; if the lilac stays, the cause is on my side (look.surround) and I take it"; skin "yes to reliefM 0.002 and to share01 0.1; roughness01 I would rather keep at 0.8" (kept at 0.8); lantern "yes to all ... with glow 6 held to the kit's line that bloom never veils the subject"; and the three `wearsNote` mended as look asked.
- The quick files of the hands (the 16 lines of `tests/QUICK-SET.txt` under `src/hands` and `tests/hands`) and `tests/world/look.test.ts` (look's, run because it reads every note of the file), once, in one call on that head, clean tree: rc 0, 17 files passed of 17, 81 cases passed, 0 failed, 0 skipped, 13 s (`raw/quick.raw`; of the 81, 8 are look.test's). Free disk 1,235 MB, least 1,228 MB.
- The pair the deputy looked at (n4296) was drawn on `5d5935830`, the trial's head before this merge; the merge adds main's batches and changes no number of the set. No new draw.
- Not in this hand-in: the note of the row `machete-steel` still says "A third of a metal"; its `metal01Note` logs the change.

## 4. The fingers, for the lead's ruling (nothing built)

- The key: `hands.build.fingerPartDeg` in `config/showcase.json`, number 5 (degrees), with its note.
- What it does: in `bonesOf` (`src/hands/rig.ts`), at the share a hand is shut, `index_1` is turned sideways by that many degrees away from the middle finger, `ring_1` by as many the other way and `little_1` by twice as many; an open hand keeps the file's turns.
- The case of `src/hands/rig.test.ts`, old words: "turn every bone from its open turn to its shut one by the share a hand is shut, by the shortest way, each a whole turn". New words: "turn every bone from its open turn to its shut one by the share a hand is shut, by the shortest way, each a whole turn, the first bones of the fore, ring and little fingers parted sideways from the middle one by hands.build.fingerPartDeg at the shut end". What changes in what it proves: for those three bones the shut turn is no longer the file's own to six places but the file's turned by the key.

## 5. The skin: a first answer by code (the count comes with the task)

- The hands' files already hold what is asked (bake branch `agent/hands-bake` 8dafc321, `pipeline/blender/hands/proportions.json`, `detail`): the nail as a plate with a fold, a paler tone (`tone.nail` 0.55, a tip and a moon) and a gloss of its own (`mask.nailGloss` 0.85: the look draws that place smoother); knuckles as shapes; creases with a darker tone (`tone.crease` 0.14, brought down from 0.38 on the lead's note n2100: "read as dark strokes drawn on"); veins and tendons. At the film still's size they are there (looked at after-2, unmarked).
- In `hands.test` no nail faces the eyes: both hands are shut (`gripCurl01` blade 1, light 1). No bake shows a nail in that view.
- What reads at phone size is a matter of width: a crease 3 pixels wide on the film still is under 1 at a third of the size. It takes either (a) a bake with wider and stronger marks (numbers of `proportions.json`; Blender 4.5.17, which is NOT on this machine, MEASURED; its size unpacked is about 1.3 GB, STATED from memory, against 1,235 MB free on the work disk and 1,568 MB on the memory disk: it does not fit over the floor without an ask), or (b) one number in look's file (`src/world/surfaces.ts`, `LOOK_TONE`): how strongly the maker's tone is multiplied on; today it is taken as it is.
