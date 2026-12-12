# n4296, point 5: the skin at phone size: what it takes, counted first

Hands builder, Dec 11, 2026, Mountain Time from the clock. By code and by records; nothing built, nothing removed.

## What is there already (MEASURED by reading)

- The two hands' files hold the detail asked for (bake branch `agent/hands-bake`, the hands' commit 8dafc321 as `src/hands/model.json` names it; the branch's tip today is 06c2db59, an idol take, with the same numbers for the hands; `pipeline/blender/hands/proportions.json`, table `detail`; `build.py` presses it in and writes the tone and the masks):
  - nails: a plate set into the skin with a fold round it (`detail.nail`), paler by the maker's tone (`tone.nail` 0.55, `nailTip` 0.4, `nailMoon` 0.1) and smoother by a mask of its own (`mask.nailGloss` 0.85);
  - knuckles as shapes (`detail.knuckle`, heights 0.009 to 0.031 in the bake's own numbers) with fine wrinkles across them;
  - creases, darker by the tone: `tone.crease` 0.38 today. Its road: 0.38, then 0.14 at take 26 on the lead's note n2100 ("read as dark strokes drawn on"), then up again: 0.14 to 0.3 at take 51 (ef45c722d) and 0.3 to 0.38 at take 72 (21255d67f, "every crease darker"). CORRECTION of my own earlier line to the deputy, which gave 0.14 as today's number: it is 0.38, MEASURED in the file at both commits;
  - veins raised on the back of the hand (`detail.handVein` height 0.008, wide 0.012), tendons, and in the sheet veins and hairs of the arm (`skin.sheet.marks.vein` share 0.9, wide01 0.1; `marks.hair`).
- The skin's two sheets (`walker-skin.colour.png`, `walker-skin.height.png`, 2048 x 2048) hold the same again, flat: looked at whole, unmarked.
- The look multiplies the maker's tone onto the colour as it is (`src/world/surfaces.ts`, `LOOK_TONE`, lines 649 and 891): no number weighs it.
- In `hands.test` both hands are shut (`hands.build.gripCurl01`: blade 1, light 1): the right fist shows its knuckles and the backs of the first finger bones, the left its back and thumb's side. NO nail faces the eyes there (looked at after-2 at its own size, unmarked). No bake and no number shows a nail in that view; a nail can be judged only where a hand is open or reaches.

## Why it does not read at phone size

- Width. On the film still (2720 across) a crease or a vein is a few pixels wide (STATED from the look at after-2 at its own size, not counted by code); at a third of that size it is about one pixel, a little darker than its ground: it goes. The tone is already at 0.38, the number the lead once had brought down as too dark from near; so the marks are dark enough and too narrow.

## What it takes, smallest first, each counted

1. One number in look's file: how strongly the maker's tone and the sheet's marks are laid on (`src/world/surfaces.ts` and one key of `config/look.json` in the skin's row). Look's to build, not mine. Disk: 0 MB. Then one pair of film stills to judge it: about 950 s and 5.5 MB each. It widens nothing: a dark line of one pixel becomes a darker line of one pixel. It answers creases a little, veins hardly, nails not at all.
2. A bake of the two hands with wider and stronger marks: numbers of `proportions.json` alone, no script changed: wider, not darker (`detail.flexCrease.wide` 0.008, `detail.palmCrease.wide` 0.012, `detail.handVein.wide` 0.012 and `height` 0.008, the wrinkles of `detail.knuckleWrinkle`, the sheet's `marks.vein.wide01` 0.1). Wide marks from near are what n2100 spoke against, so how wide is the lead's or the deputy's to say.
   - It needs Blender 4.5.17. It is NOT on this machine (MEASURED: no `blender` on the path; three empty folders `/tmp/blender_*`).
   - Its size: 377,826,816 bytes (360.3 MB) as it comes, STATED by the mirrors' lists (https://mirror.yandex.ru/mirrors/blender/Blender4.5/ , https://mirrors.aliyun.com/blender/release/Blender4.5/ ); unpacked about 1.3 GB, STATED from memory, UNKNOWN by measure.
   - Room now, MEASURED: work disk 1,235 MB free (floor 500); memory disk 1,568 MB free; memory 7,957 MB, 4,780 MB free. Unpacked it fits on neither with the floor kept (work disk: 1,235 less 1,300; memory disk: 1,568 less 1,300 leaves about 270, and what stands there is taken from memory).
   - What could go to make room (an ask, nothing touched): `/dev/shm/hands-suite/work/test-site` (1,015 MB), `test-page` (678 MB), `test-hands-route` (340 MB): six built sites of about 340 MB each, left by my test suite of this morning (folder dated Dec 11, 5:44 AM; nothing in them written since noon, MEASURED; `out/work` holds no link to them today). STATED: a test that wants one builds it again. With them elsewhere or gone the memory disk has about 3,600 MB free and Blender stands there. I move or remove nothing without the word.
   - What a take writes: the two hands and their lighter ones, two sheets and their smaller ones: 16.2 MB in `public/models/hands` today (MEASURED), and its working files beside (UNKNOWN); seconds of a take: UNKNOWN from the records at hand.
   - What a hand-in of it changes: `public/models/hands/*` (the hands' files and sheets), `src/hands/model.json`, `src/hands/skin.json`, the parts' table by `npm run parts`; the tests that bind the files' bytes read them from the record, so no test line changes.
   - Then one pair of film stills: about 950 s, 5.5 MB each.
3. A view of a hand that is open, for the nails: a state where a hand reaches or holds a plain thing (`gripCurl01.plain` 0.35). No build: a view to name, the deputy's or the lead's.

## What I would do

2, on the deputy's word for the room, with 3 for the nails; 1 beside it if look is willing. A new reference picture of a hand is an ask first: T-A and T-B show none.
