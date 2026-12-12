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
