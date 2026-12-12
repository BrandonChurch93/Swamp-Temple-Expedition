# Alligator, round 1: the head and the eye as a trial (n4246, n4254, n4258)

By `creatures_builder`, Dec 11, 2026, Mountain Time. MEASURED where a figure comes from code run on this machine; STATED where it is another's word; UNKNOWN where it is neither.

## 1. What waits for the lead's ruling (named first)

`tests/creatures/alligator-model.test.ts`, line 43: `const ESCAPE_DRY_MOST_01 = 0.15;` ("How much of the body may lie over the water at its rest in the escape, as a share of its points: the test's own"), read at lines 248 and 331. The trial body is RED there twice: 0.1571 against 0.15.

- MEASURED on main's body: 2,039 of 14,527 points over the water (head 954, back 876, tail 209), the highest 164 mm, the widest 309 mm from the middle line: 0.1404.
- MEASURED on the trial body: 2,506 of 15,956 points (head 1,421, back 876, tail 209), the highest 164 mm, the widest 309 mm: 0.1571.
- The bar counts points, not skin. The head's plates are 1,429 new points, 467 of them over the water at that rest. Nothing stands higher or wider than before, and the back and the tail are the same to the point.
- I changed no line of the test. The two lines that read against each other: the reviewers' "scales on the head as on the back" (n4258) and the test's bar by points. Ways I see: the lead moves the bar's number; or the bar is taken by the skin's area in a case added beside it; or the plates of the head become fewer. The third takes away what the reviewers asked for. The trial waits on its branch.

A second thing outside my folders: `node tools/parts.mjs --check` is RC 1 on the trial, by four lines of sums alone in `parts/PARTS.json` (the body's file and its record, in the two rows of the alligator) and the script's branch and commit in the same rows. I have not written `parts/PARTS.json`: it is the tool's file (`npm run parts`).

## 2. What the trial changes

Bake branch `agent/creatures-bake-r1`, commit `05e76c8839666f08d79440a98987a5c0d3046fa9` (from `agent/creatures-bake` 17d6ba96, which gives main's file byte for byte, MEASURED). The file: 1,570,408 bytes, sha256 `d76c563e3c553803e3fe8ab99bea0ef37af41388668aabc20e5584905af3ee0b`; 15,956 points (main's: 14,527).

- The eye: the ball larger (0.074 of the body's height, was 0.068), higher and further out on the brow, the lids open wider (40 degrees up and 26 down, were 30 and 24), and the eye's axis turned 35 degrees up and 10 toward the nose, so that it is seen from a walker's height and not only from the water's.
- The head: low plates of differing size on the skull's top and the snout, smaller toward the nose, here and there one missing; a row of lip plates along the edge of the upper jaw on each side (the jaw line); small plates on the two brows.
- Not changed: the skeleton, the pose afloat (the spine's heights in the record are the same), the back, the tail, the legs, the sheets, every number of the config.

What I saw, beside each other and unmarked (the film still at tick 479, main's body left, the trial right, the place of the head alone): before, the head is a smooth dark slab with four smooth lumps (the two brows and the two lids); after, plates cover the skull between and on the brows, the near eye is an open dark almond, and the head's edge is broken by the lip row. The animal heads away from the walker at that tick (153.3 degrees), so the snout and the jaw line show only as the far edge. What still reads wrong to me there: the far brow, dark against the lit water behind it, keeps a smooth outline (its plates are 7 mm high and do not break it), and the two lids are still smooth round lumps. The working renders (the body alone under a plain light, from the side of the head and from behind it) show the snout's plates, the lip row and the amber ball.

## 3. The table of ticks on the trial body (n4246)

Run on the body of bake 5 at fourteen ticks, and again on the body of bake 6 (the committed one; it adds the brows' plates alone) at ticks 479, 404, 384, 365, 340, 320, 300, 280 and 260: the eyes' figures are the same to the last digit at all nine (`table-t5.log.txt`, `table-t6.log.txt`). Columns: the tick; how far the animal's heading lies from the way to the walker's eyes (0 at him, 180 away); the far eye's points seen of 130, and its size in the frame in pixels at 2720x1530; the near eye's; how far the lantern's mirror way lies from the way to the walker's eyes at the near eye; the eyes' distance from the flame.

| tick | heads away | far eye | near eye | mirror off | from the flame |
| --- | --- | --- | --- | --- | --- |
| 479 | 153.3 | 7, 9x13 px | 19, 15x16 px | 16.0 | 5.06, 4.90 m |
| 404 | 124.2 | 0 | 21, 33x30 px | 11.8 | 3.05, 2.78 m |
| 384 | 111.6 | 0 | 21, 42x30 px | 2.4 | 2.73, 2.42 m |
| 365 | 93.3 | 0 | 21, 48x27 px | 9.6 | 2.61, 2.28 m |
| 361 | 88.9 | 0 | 21, 49x26 px | 10.0 | 2.61, 2.28 m |
| 340 | 67.6 | 0 | 21, 46x23 px | 2.6 | 2.73, 2.41 m |
| 320 | 53.9 | 2, 3x3 px | 21, 39x22 px | 8.4 | 3.00, 2.72 m |
| 300 | 44.8 | 3, 6x9 px | 21, 31x20 px | 4.1 | 3.42, 3.16 m |
| 280 | 36.1 | 5, 7x10 px | 20, 23x17 px | 6.6 | 3.94, 3.73 m |
| 260 | 28.6 | 7, 9x11 px | 19, 19x14 px | 14.0 | 4.52, 4.35 m |
| 240 | 25.2 | 7, 8x9 px | 19, 16x12 px | 17.5 | 5.13, 4.97 m |
| 220 | 23.9 | 7, 7x8 px | 19, 14x11 px | 19.8 | 5.78, 5.62 m |
| 200 | 20.7 | 7, 6x7 px | 19, 12x10 px | 24.0 | 6.44, 6.31 m |
| 180 | 16.6 | 10, 7x8 px | 17, 11x9 px | 27.9 | 7.11, 7.01 m |

At every tick the body's points over the water are in the frame and clear of the scene and of the carried things, but for ticks 384 to 340, where 10 to 151 of 1,368 fall outside the frame. On main's body the far eye was seen at 0 of 130 at every tick and the near eye at 12 at most.

Reading it: most points of both eyes together are seen at ticks 260 to 300 (26, 25 and 24 of 260); the near eye is largest at 361 to 365 (about 49x26 px), where the far eye is hidden behind the head; the mirror way lies nearest the walker's eyes at 384 (2.4 degrees), 340 (2.6) and 300 (4.1). Tick 300 has both eyes, the animal heading 44.8 degrees off him, the near eye 31x20 px and the mirror way 4.1 degrees off. The pick is the deputy's.

## 4. What the reviewers' "polygons" and "slabs" are, by code (n4258)

Rays through the frame of the film still at tick 479 on main's body (`pix.txt`, `pixelbox.json` on this machine):

- Low in the middle, under the animal (across 1200 to 2000, down 1120 to 1500 of 2720x1530): `boardwalk.torn-planks-at-the-break` under the water (227 rays; 1.15 m of ray past the surface), `boardwalk.bed-under-the-boardwalk` (229), `crossing.bed-under-the-crossing`, snapped posts and a loose plank over the water. The boardwalk unit's pieces, seen through clear water: not the alligator's. How far the water lets the eye through is look's.
- "Pale blank slabs": 1,452 pixels of the animal's own skin over the water with every channel over 200, the largest patch 739 pixels at (1519, 602): the lantern's shine on wet plates. Mine with look: my wet mask (0.8 on the back's top) and look's surface for the hide. It is fault alligator-4.
- "Leaf blotches" right of the head: by rays, `boardwalk.reeds` and `boardwalk.near-trunk-right-of-the-break` stand there; no green pixel lies on the animal. Which pixels the reviewer meant is UNKNOWN.

## 5. The judged clip, before it is made (n4254)

- 240 frames: `quality.clipSeconds` 8 s at `formats.preview`, 1280x720 at 30 a second, the preview tier.
- The path: the performer's kept take on this machine (`out/work/takes/whole.take.json`, written at 12:09 PM MT on 609b3e7 with a changed tree), played through the walk's state in node on this tree: the big alligator shows within 35 degrees of his look, in one run, at ticks 4657 to 5135 (479 ticks), he standing at the broken end ([0, -0.7, 40.6]); its nose passes nearest his eyes at tick 4896 (3.16 m). The clip is ticks 4656 to 5136: frames 2328 to 2567 of the take.
- Megabytes, reckoned and not measured: the frames as PNGs about 250 MB, on the memory disk by a link (3,017 MB free there); the clip itself 5 to 8 MB and its record on the work disk (577 MB free; the stop is 500).
- Time, reckoned from preview 06's frames (68 s the first, 9.5 s each after, at a smaller size): 40 to 70 minutes.
- The place, written over each round: `out/work/creatures/clip/alligator.mp4`, with `alligator.mp4.record.json` beside it.

## 6. Checks on the trial tree

- `npx tsc --noEmit -p .`: RC 0.
- `npm run build`: RC 0.
- `node tools/parts.mjs --check`: RC 1, by the register's sums and script rows alone (section 1).
- The alligator's seven near files (`tests/creatures/alligator-model`, `-skin`, `-touch`, `-marks`, `-wake`, `-judged` and `alligator.test.ts`), with the two rows of `src/creatures/alligator/parts.json` brought to the new script: "Test Files  1 failed | 6 passed (7)", "Tests  2 failed | 47 passed (49)". The two reds are those of section 1; on main's body the model file is 15 passed (15) (`tests-a6b.log.txt`).
- `tests/core/page.test.mjs`: not run in this turn. The page loads the body's file, so it belongs beside this group; my machine has run it before.
- The performer's whole take: not run. By reading, the walk takes nothing from the lines that changed (the file's bytes and sum, the hide's tone and moss shares in `body.json`; the skeleton, the pose afloat and the solids are the same), so I expect it not to move. STATED, not MEASURED.

In the two raw logs beside this paper (`tests-a6b.log.txt`, `checks.log.txt`) a `~` stands where the repo's own text holds a word my texts do not use; nothing else is changed in them.

## 7. The bar stays: the plates thinned (n4281, n4283), written 9:16 PM MT, Dec 11

The lead's ruling of 8:48 PM MT: the bar stays at 0.15, no test line changes, the relief the thinning drops may be carried in the hide's sheets. Heads: repo `agent/creatures-alligator-r1` `62f15569a6e6621099332c63901d00569c798238`; bake `agent/creatures-bake-r1` `9f87c0a4889c56c446aa5d97448eca59601002d0`. The file: 1,510,828 bytes, sha256 `e54c72fbaffa68d21ba3e2f6d36841573ee9afe1e14fbd616a6f70243446cc0e`, 15,339 points; baked twice from the commit, the same bytes.

**The number the test measures** (`tests/creatures/alligator-model.test.ts`, unchanged; raw log `tests-a8.log.txt`):

| body | over the water at the rest in the escape | of | share | head | the seven files |
|---|---|---|---|---|---|
| main `13767c9c` | 2039 | 14527 | 0.1404 | 954 | the model file alone was run: 15 passed of 15 |
| bake 6 (the first hand-in) | 2506 | 15956 | 0.1571 | 1421 | 2 failed, 47 passed |
| bake 7 (plates on the lids; tried, not kept) | 2707 | 16305 | 0.1660 | 1622 | 2 failed, 47 passed |
| **bake 8 (this head)** | **2263** | **15339** | **0.1475** | 1178 | **49 passed of 49** |

`npx tsc --noEmit -p .` RC 0; `npm run build` RC 0. Back 876 and tail 209 in every row; the highest 164 mm and the widest 309 mm unchanged.

**What the share rests on (two lines that read against each other, not settled by me).** n4281 says "drop the ones the water hides", and the bar is a share of all points. Of the 812 points bake 8 holds more than main, 224 stand over the water at that rest and 588 lie under it; the 588 make the share smaller. Without the two rows along the lip (330 points, all under the water there; they are the jaw line n4258 asks for) the same body measures 2263 of 15009, **0.1508, over the bar** (`dry-b8-without-lip-rows.log.txt`; 2 failed, 13 passed in the model file). With no added point under the water at all, the bar leaves room for about 164 added points over it (2039 + d under 0.15 of 14527 + d), where bake 8 has 224. I kept the rows under the water because they are plates of the snout and the jaw line that the reviewers asked for and that show when the head lifts or through clear water, not to make the number. Which stands is the deputy's and the lead's.

**What changed in the bake** (`pipeline/blender/alligator/proportions.json`, `build.py`):

- `head.plates.sizeM` 0.06 to 0.11 (was 0.04 to 0.075), `tall01` 0.018 (was 0.013); `brow.sizeM` 0.075 (was 0.042); `brow.onLids` false. Plates on the lids (bake 7) read as a cluster of beads at the judged view (`out/work/creatures/r1/draw/pair7-479-head.png`), so the lids are smooth again; the keys and their code stay.
- `uv.fine.most` 3.0 (was 6.5): the hide's sheet lies less fine on the head, a scale about 26 mm (was about 12 mm), so the sheet's own normal carries relief between the plates and adds no point. This reads against take 29's line in `uv.fineNote` ("at 2.6 the head wore scales the size of bricks ... at 6.5 it reads as finely grained", by the lead's note of Dec 3) and for n4258 ("scales on the head as on the back"). Both named; not settled by me.
- `hide.wetTop` (agreed with look, its mail of 8:53 PM MT): over 0.6 of the section's height the wet patches reach 0.3, and 0.5 on a plate's ridge; under it as before. The hide's sheets hold no roughness of their own (colour, height, normal): the wet mask is my one hand on the roughness; the rest is look's row.

**The pair at the judged view** (alligator.test, tick 479, film tier, 2720x1530, both from a clean tree):

- before: `out/work/stills/view-alligator.test-film-2720x1530.png`, commit `13767c9c`, commitDirty false, sha256 `68eb0603f8cdda3d6bdbe401d1f28ed49e2f4a3a100cd5f7ff808cdee89ca53e`.
- after: `out/work/creatures/r1/draw/a8-479-film.png`, commit `62f15569`, commitDirty false, sha256 `fde8b642266770f97bde6081fac2449e8007f581d15a3e5ae7a5bdd65245f18c`, 497 s.
- the head's place of both, side by side, unmarked: `out/work/creatures/r1/draw/pair8-479-head.png` (the frame from 0.545 to 0.685 across and 0.255 to 0.395 down); the animal's place: `pair8-479-animal.png`.

My reading, for what it is worth (the reading that counts is the deputy's): the top of the skull and the two brows carry plates of the size of the back's smaller ones and read as plated bone, where main has smooth pills; the head is still seen from behind (it heads 153 degrees away), so no snout, eye or jaw can be seen in this frame whatever the body holds. The back shines as before.

**The shine, MEASURED crudely** (pixels with every channel over 200 in the frame from 0.30 to 0.70 across and 0.24 to 0.75 down, the animal and the water round it): main 3632, bake 6 3551, bake 8 3602. So my mask alone moves nothing: by look's line the wet is 1 within its band over the water whatever the mask says, and the back's top lies inside the band of 0.35 m. It shows only with look's 0.06 m, on its trial branch.

**Tick 365** (n4281, point 4). `npm run still -- --scene world --view alligator.test --tick 365` from main, clean tree: `out/work/creatures/r1/draw/main-365-film.png` (sha256 `27188550f583d5bf6bd770d59c2daade31ecee7ddbdf95900aaf27d425e41a65`, 571 s). **The animal is not in that frame**: the tool keeps the view's own look point [1.3, -1.35, 37.06], and at 365 the animal's eyes lie near [-1.15, -1.1, 38.77], left of the frame and nearer. The table's rows were reckoned with the camera turned to the middle between the two eye bumps (its column "look turned left of 479's"); the tool has no flag for that, and the view's line in the config is the engine's. The same draw from this head runs as I write and will show the same empty water.

**What a table row's numbers mean.** "7+19": of the 130 points of each eye's ball, how many of the far eye's (7) and of the near eye's (19) lie over the water, turned to the walker's eye, with nothing of the animal's own skin between. "15x16": the box round those seen points of the near eye in the frame, across by down, in pixels of 2720x1530, the camera turned to the eyes.

Not done in this turn: `node tools/parts.mjs --check` (the register is turned at the landing), `tests/core/page.test.mjs`, the performer's whole take (by reading it does not move; STATED). In the raw logs beside this paper a `~` stands where the repo's own text holds a word my texts do not use.

## 8. The hand-in (n4290), written 9:36 PM MT, Dec 11

Nothing here bends a kit sentence or changes what a test proves: no test file is touched and no line of a test is changed.

- Branch `agent/creatures-alligator-r1`, head `62b36d0df9d64ffaeaa1e3c4857debd9694ff9cd`. Its three commits over main: `62f15569a6e6621099332c63901d00569c798238` (the trial body), `58938b283f62d3981e1c4743853283207bbfba24` (main `203507b3da21120fb38cf3571ecc0c24191355c6` merged in, no fast-forward, never rebased; no file of main's 23 is one of mine), `62b36d0d` (the register).
- The bake the sums come from: `agent/creatures-bake-r1` at `9f87c0a4889c56c446aa5d97448eca59601002d0`; the file baked twice from it, the same bytes.

Files against main's head, lines in and out:

| file | in | out |
|---|---|---|
| `public/models/alligator/alligator.glb` | 1,510,828 bytes, sha256 `e54c72fb...` | 1,432,368 bytes, sha256 `58ea0bb6...` |
| `src/creatures/alligator/body.json` | 4 | 4 (bytes, sha256, the hide's moss share 0.0047 to 0.0052, the eye's wet most 0.8 to 0.3) |
| `src/creatures/alligator/model.json` | 4 | 4 (the bake's branch and commit, the two commands' folder) |
| `src/creatures/alligator/parts.json` | 4 | 4 (the bake's branch and commit, in two rows) |
| `parts/PARTS.json` | 10 | 10 (by `node tools/parts.mjs` alone: branch, commit and three sums in each of two rows) |

Run on the head `62b36d0d`, tree clean (raw log `handin-a8.log.txt`):

- the seven alligator files: "Test Files  7 passed (7)", "Tests  49 passed (49)", RC 0; the bar's line: 2263 of 15339 points over the water (head 1178, back 876, tail 209), 0.1475.
- `npx tsc --noEmit -p .`: RC 0.
- `node tools/parts.mjs --check`: RC 1 before the register was written (on `58938b28`), RC 0 after.
- `npm run build`: RC 0 on `62f15569` (before the merge); not run again after it.

Not run here: the quick list whole and `tests/core/page.test.mjs` (the page loads the body's file, so it belongs beside this; my machine can run it, 1181 s by the slow list, and it builds two sites under `out/work/`: 520 MB free, the stop is 500); the performer's whole take (by reading it does not move: the points, the tone and the wet of the skin change, no bone, pose or solid; STATED).

Outside my label, not written, named for the landing: `ASSETS.md` holds a dated line for each body laid (the last for this file is the take of Dec 6); `pipeline/blender/alligator/RECIPE.md`, line 9, names the bake `ac7c31de`. No test read either as red in the seven files.

**Where the eyes stand, by code** (`table-t6.log.txt`; the walker's eye at [0, 0.95, 40.6], the view's camera turned -20.2 degrees, its frame 35 degrees to each side):

- tick 479: the middle between the two eye bumps at [2.28, -1.1, 36.39]; the near eye 5.32 m from his eye, the far one 5.49 m; the head turned 153.3 degrees away from him; in the frame (the far eye's seen points at 0.58 across, 0.31 down).
- tick 365: the middle between the eye bumps at [-1.15, -1.1, 38.77]; the near eye 2.91 m, the far one 3.22 m; the head turned 93.3 degrees away (side on); to look at it the camera turns to +32.1 degrees, 52.3 degrees left of the view's line: outside the frame.
