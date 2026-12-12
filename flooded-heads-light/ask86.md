# ASK 86: the flooded room's soft light by place at the right wall's two heads

A stand-in on a branch. Nothing here says how the room reads: the helper looks and scores.

Branch `agent/look-flooded-heads-light`, head e4e37a59334bec8192a8bcd76ceabf3fa98fd122 (cut from main 65dcc1e81; main d8275c992 and 1b9ffa497 merged in, never rebased).
Two commits of the work: 72ce43a3d (the table, the reader, the row, the handing by unit, the test file) and d68744561 (the box set by the built models' own measures, one case added). Said plainly: the ruling asked one commit; the second mends what the first still showed and is kept apart so that the first box can be read failing.

## What stands on the branch

- `config/look.json`: a new table `inside.bounceTimesByPlace`. One row, "Right wall heads of the flooded room": area 7, box x 1.5 to 1.97, y -1.2 (the water's line) to 0.65, z -38.25 to -35.45, times 0.75, easeM 0.03. Each number has its note and its LOG.
- The heads' row: `mossMaskTimes` 2.5 back to 2 with this step (the helper's note n4464), logged in the row.
- `src/world/look.ts` (the reader), `src/world/surfaces.ts` (`placeSoftOf`, `placeSoftByUnit`), `src/world/outside.ts` (`dressModel` takes the places of the model's unit), `src/world/index.ts` (hands them on).
- `tests/world/place-soft.test.ts`, new, 10 cases, and its one line in `tests/QUICK-SET.txt`. No standing test line changed.
- No line of the shader is new: a row is one more box in the list the rooms' lines already loop over. No water value, no shaft, no ceiling pattern, nothing of the heart is touched.

## What waits on the lead's ruling

1. The box is laid on the built models of the place's room's unit alone (here: the flooded room's). Every other thing is drawn by the program it had: the hand, the lantern, the creatures, the other rooms. Reason, MEASURED: handed to every surface, three standing cases of `tests/world/index.test.ts` (lines 351, 850, 990) failed, for they compare the page's program text with the rooms' own list; by unit they hold as written. What it means for the picture: his hand at those heads is NOT darkened by the box, with the box or without it.
2. Two commits, not one (above).
3. times 0.75, not the 0.65 first written: measured, below.

## The measures

flooded.test, preview, 2720 by 1530, means as stored (red, green, blue) and brightness (0.2126 r + 0.7152 g + 0.0722 b). All MEASURED by code; nothing drawn on a picture. Raw: `flooded-heads-light/measure-ask86-raw.txt`.

| part of the picture | main | first box (0.65, x 1.66 to 2.02) | second box (0.75, x 1.5 to 1.97), the head | S09, its own part |
|---|---|---|---|---|
| near right head | 84.0, 72.2, 53.8 (73.4) | 74.4, 62.0, 45.1 (63.4) | 75.3, 62.9, 45.7 (64.3) | 65, 62, 55 (62.1) |
| lower right head | 82.5, 75.2, 58.1 (75.5) | 63.7, 56.5, 42.4 (57.0) | 69.5, 62.3, 47.2 (62.8) | 66, 63, 54 (63.0) |
| back middle head | 72.2, 66.5, 51.9 (66.6) | 72.9, 67.0, 52.6 (67.2) | 72.9, 67.0, 52.6 (67.2) | 112, 105, 91 |
| right wall alone | 33.3, 28.0, 19.4 (28.5) | 32.8, 27.4, 18.9; 1,107 of 13,426 pixels darker | 33.3, 28.0, 19.4; 0 pixels differ | see below |
| left wall | 27.7, 25.1, 18.5 | 0 pixels differ | 0 pixels differ | 48, 47, 41 |

- The heads come down to S09's brightness: 64.3 and 62.8 beside 62.1 and 63.0. Their colour stays warmer than S09's (red 4 to 10 over, blue 7 to 9 under): a share of light cannot change a colour.
- The wall is not darkened: in the wall's own part no pixel differs from main's picture.
- The back wall's heads move by under 1: they share the heads' row, so this is the moss number alone (3,528 pixels lighter, 371 darker of 14,630). The box and the moss number were not drawn apart in a still of their own.
- The side room's view (sideroom.test) at the first commit is byte for byte main's picture (sha256 06a454fc...). Not redrawn at the second commit: STATED the same, for only the row's numbers changed.
- The escape's view was not drawn: the hold of n4527 stands there.
- Cost: one still each, not a clean measure: main 393 s, the take before 389 s, first box 405 s, second box 402 s. The flooded room's models pay one more box in the loop (5 for 4); no other unit pays.

## A slip of mine in the earlier measures, said plainly

The part of the picture I called "right wall" in ASK 75's paper and in the mails before (0.793 0.283 0.847 0.462) holds the near head's front in its right half: that head's model stands out to x 1.544, 0.16 m in front of its box in the layout. MEASURED now: about a third of that part's pixels are head. So "the wall 49, 41, 29" was too light: the wall alone, in the left third of that part, is 33, 28, 19. The lead's sentence built on my number ("on main the heads are the lighter, about 1.8 times the wall") is, by the mended number, about 2.5 times. The ruling's direction is the same and stronger: the wall wants to go up.
S09's own number for that part (111, 100, 89) was read in the same box and may hold a head's edge as well: UNKNOWN, not looked into.

## Why the first box was mended

MEASURED in `public/models/flooded` (read, not changed): the right wall's model reaches in to x 2.0017, 0.048 m nearer than its face at 2.05; the near head's model stands out to x 1.544; the far head's to 1.7035; the far head's ring hangs at x 1.576 to 1.624. The first box (1.66 to 2.02, eased to 2.05) darkened the wall's carving (1,107 pixels of the wall's own part) and left the near head's foremost 0.12 m out. The second box eases out at x 2.00, before the wall's nearest point, and holds each right head from its foremost point. The far head's ring now hangs in the box above the water's line. A case reads the models' own boxes and shows the first box failing.

## His hand at those heads

STATED, not run: the wading ledge along the right wall lies 1 m under the water (its model's top at y -2.2, x 0.65 to 2.05, z -37.5 to -33.1). The near head hangs over it from y -0.14 to 0.6, about 2 m over his feet; the far head stands just past the ledge's far end. So he can stand under the near head and beside the far one, and a hand held out toward the wall can come into the strip (x over 1.5). No view and no preset of `config/showcase.json` puts him there, and that file is not mine: no picture. By the handing by unit his hand is drawn by the program it had, so a picture with the box and one without would show the same hand. If the lead wants the hand to darken there too, the box goes to every surface and the three standing cases named above want the lead's word first.

## The wall going up: in words only, nothing built

The right wall alone is 33, 28, 19 where S09's part reads 111, 100, 89; the left wall 28, 25, 19 where S09 has 48, 47, 41.
- A way with what stands: a second row of the same table over the right wall's own stone (x 2.00 to the room's bound, the water's line to the roof's start, along the wall), times over 1. The reader takes any number from 0 up. It begins where the heads' place has eased out, so the two do not meet. The roots on the wall would lighten with it.
- What a share of light cannot do: S09's wall is greyer (blue 0.80 of red; ours 0.58). That is the stone's colour or a tint by place, a step of its own.
- Open for the lead: the right wall alone, or both side walls; how far up (toward S09's 111 is about 3 times in stored numbers, more in light); and whether the wall's lower courses at the water stay as they are, for the water's colour is stopped.

## What was run

On the head e4e37a593 (main 1b9ffa497 merged in), 8:29 to 8:37 AM MT, Dec 12, 2026. Raw: `flooded-heads-light/run-e4e37a593-raw.log`.

- `npx tsc --noEmit -p .`: rc 0.
- `node tools/parts.mjs --check`: rc 0.
- The 48 files of `tests/world`, one by one: 48 of 48 rc 0, 454 cases passed, 0 failed, 140 s. Slow files: `tests/world/lamp-follow.test.ts` 15 s, `tests/world/roofed-waters.test.ts` 11 s.
- `src/walk/person-coarse.test.ts` alone: rc 0, 5 of 5, 294 s. Its three sums are the standing ones the file pins: ticks 41158, inputs b8a368bc..., calls f60dd14e..., stood 13e9fa01....
- Before the merge of 1b9ffa497, on d68744561: 48 files rc 0, 454 passed, 151 s. On 103409440 (the first commit with main d8275c992): 48 files rc 0, 453 passed, and person-coarse 5 of 5 in 300 s.
- New numbers in the config: `inside.bounceTimesByPlace` and its row's area "7", min [1.5, -1.2, -38.25], max [1.97, 0.65, -35.45], times 0.75, easeM 0.03. Changed: the heads' row's `mossMaskTimes` 2.5 to 2.
- Stills, each built from the tree it names: `out/work/mirror/heads-103409440-flooded.test.png` (first box, sha256 980498fa...), `out/work/mirror/heads-box2-flooded.test.png` (second box, sha256 c925a902...; drawn from the tree of d68744561 a few minutes before that commit was made, the same two files), `out/work/mirror/heads-103409440-sideroom.test.png`. Main's: `out/work/mirror/take-66278f11b-flooded.test.png` (byte for byte the still of main 71d40e9cc). Not redrawn on main 1b9ffa497: STATED the same, for the merges since changed the heart's walls, the hands and the crossing only.
- Unmarked pairs, 1878 by 525, by path, in no branch: `out/work/heads/ask86.main-beside-take.png`, `out/work/heads/ask86.take-beside-S09.png`.
- Free space, lowest in this piece: work disk 1,121 MB (8:33 AM, after the pairs; the two builds dipped to 1,171 and 1,159 MB), memory disk 2,965 MB.

