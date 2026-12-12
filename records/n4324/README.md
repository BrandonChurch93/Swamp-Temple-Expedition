# The murals of the hall of roots, take 60 (the deputy's notes n4299, n4311, n4319, n4324)

Written Dec 11, 2026, 11:27 PM MT by far (the agent scenes_far_builder). Labels: MEASURED, STATED, UNKNOWN.
Nothing here is a score: the deputy looks and scores. The words `roots.murals.order` stay a stand-in.

## Heads

- The head handed in: `agent/scenes-far-murals-order` at `1b4302e5e1a68e79c537706210500893bb0bcf53` (pushed).
  It is ONE commit for the row, `05330de7e` on main `03d3dd398`, and the merge of main `27ce076aa` (batches 148, 149).
  Main stood at `4bf39c647` at 11:25 PM MT: one commit of record more (`kit/CLOCK.json`, `kit/PROGRESS.md`), not in the head.
- `git diff origin/main(27ce076aa) HEAD`: 9 files. `ASSETS.md` +1 (the line after the take-58 line of the hall, outside
  my folders), `parts/PARTS.json` 56/56 (by `npm run parts` alone), `pipeline/blender/roots/RECIPE.md` +4,
  `public/models/roots/models.json` and `rough/models.json` 31/15 each, the two `murals-on-the-right-wall.glb`,
  `src/scenes/roots/dressing.test.ts` +170/-0, `src/scenes/roots/parts.json` 1/1 (the row's script commit `fe0f1a58`).
- The bake branch `agent/scenes-far-bake`: `4a7337cc` (first writing, not kept), `fe0f1a58` (the kept bake: shapes.json and
  six lines of build.py, `order_signs`, the new key `paintOn.order.rowEnds`), `5827c503` (one line of words: a time set right). Pushed.
- An older local branch `agent/scenes-far-murals-read` (take 59 at `7786c9647`, merge `0ab83cf1e`) was never pushed and is not offered.

## What changed against main (MEASURED by code from the made files and the bake's table)

| | main (take 58) | take 59 (not handed in) | take 60 |
|---|---|---|---|
| the stone of the order, across by high | 0.705 x 0.90 m | 1.0 x 1.15 m | 0.785 x 1.15 m |
| its edge at the pier's side (the pier's made file begins at z -15.398) | z -15.395 | z -15.095, 0.30 m inside the pier | z -15.400 |
| the other two stones, z | -17.511 to -16.101 | the same | -17.601 to -16.201 (0.09 m nearer the box's end; size kept) |
| each ring sign across | 0.12 m | 0.35 m | 0.35 m |
| a sign's cut at 640 wide from the stop | 32 to 36 px | 96 to 100 px | 94 to 101 px wide, 94 to 97 px high |
| counting marks read in the signs of turns 1 to 4 | one merged mark each | 1, 2, 3, 4 | 1, 2, 3, 4, each 15.3 to 17.9 px |
| places of a sign behind a still solid of the layout (25 a sign) | not read | turn 2: 18, turn 3: 14 (the pier) | none |
| share of the judged frame `roots.murals`: the stone of the order | 21.7% | 40.0% | 30.7% |
| the three stones together | 55.4% | 73.9% | 61.9% |
| the four signs (the paint's boxes) | 2.1% | 14.9% | 14.4% |
| share of the first stone that lies inside the frame | 72.5% | 72.6% | 60.0% |
| the murals' file, full set | 77,293 tri, 3,611,824 B | 86,315 tri, 3,950,692 B | 78,565 tri, 3,666,676 B |
| the murals' file, smaller set | 4,407 tri, 381,564 B | 4,491 tri, 398,188 B | 4,487 tri, 397,388 B |
| the smaller set whole (budget 200,000) | 187,523 tri | 187,607 | 187,603 |

A cost, told plainly: the first stone (the disc over the crescent) moved 0.09 m toward the end of the layout's box, and the
frame of the stop begins at about z -17.27, so 60% of it is in the frame where 72.5% was.

## Where it departs from the plan you approved in n4324

1. Signs 0.35 m, not 0.33 m. The first writing (0.33 m on a stone 0.78 by 1.06 m, bake `t60`, `signs-read-t60.json`) read
   92 by 90 and 88 by 87 px for turns 1 and 4: under the 90 of n4299. Not kept.
2. The stone is 0.785 m across (not 0.78) and 1.15 m high, so that 0.35 m signs fit; its edge is at z -15.400.
3. A new key, `paintOn.order.rowEnds` (six lines in `order_signs`): two signs at one height stand at the two ends of the
   field. Without it the sign of turn 3 stood 0.05 m left of turn 2's and the pair did not fit the narrower stone. The
   signs' order, turns, counts and heights are the walk's as before; only where turn 3 stands across changed.

## The new case (what it reads)

`src/scenes/roots/dressing.test.ts`, inside the describe 'the order of the rings reads from the stone of the murals at
phone size': 'no ring sign lies behind a solid of the hall that stands still, seen from the stop' and its broken copy.
It reads `world/layout.json` (the hall's solids of kind wall, pillar, floor, ceiling, step, platform, statue, plinth, rock
that do not move, as boxes; a turned box by the square that holds it), the config's view `roots.murals` (the eye) and the
bake's table (`stone.murals.paint.stone`, the signs). From the eye a straight line to the middle and to 24 places on the
edge of each sign must meet no such box. It does NOT read the made files, the murals' own box, a void, or the roots, which
move and hang thin in a box many times their size: whether a root hangs before a sign is seen in a still only.
- RED once on take 59's files: `red-t60.*`, 1 failed, 14 passed ("turn 2: 18 of 25 places of the sign lie behind Square
  pier, right 1", "turn 3: 14 of 25 ..."), 10:46 PM MT.
- GREEN on take 60: `green-t60.*`, `src/scenes/roots` 3 files, 50 of 50, 10:48 PM MT.

## Guards on the head 1b4302e5e

- `npm run parts` after the change and again after the merge of main (the second time: unchanged); `npm run parts -- --check` rc 0 both times.
- `npx tsc --noEmit` rc 0.
- The quick list whole: 317 of 317 files, 3,183 passed, 1 expected fail, 2 skipped, 10:50:59 to 10:57:44 PM MT (`quick-t60.*`).
- Slow guards, 120 of 120 (`slow-t60.*`, 10:57:52 to 11:02:34 PM MT): `tests/core/whole-take-draws.test.ts` 3,
  `src/scenes/escape/escape.test.ts` 68, `tests/creatures/spider.test.ts` 31, `src/scenes/logrun/walk.test.ts` 5,
  `tests/hands/route-hands.test.ts` 13.
- `tests/core/page.test.mjs`: named, not run (whether this machine can run it: UNKNOWN).
- No floor and no solid of the walk's ground changes; `src/scenes/causeway/sample/head.test.ts` not touched.

## The one trial still and the pair

- `/home/user/workspace/ste/out/work/wt-far2/out/work/n4291/murals-trial-t60.png`: 2720x1530, 4,443,104 B, 1,311.70 s,
  11:03:13 to 11:25:14 PM MT, sha256 d1836c18d20ce161381a42a177550e702eda489466645a9cb3423c3368d17634, `--scene world
  --view roots.murals`, drawn from the head itself (the page built at 1b4302e5e, the tree clean; `src/scenes/roots/draw.ts`
  there is main's blob 8e22700af5d9eb38dcd2246e2d8d238dee508371, the order head's file). A builder's trial, unmarked.
- The pair at phone size, unmarked: `/home/user/workspace/ste/out/work/n4291/murals-pair-t60.jpg` (1280x360: the still at
  640 wide beside the approved picture of the hall at 640 wide). Copies of the still: `.../n4291/murals-trial-t60-640.png`,
  `-1280.jpg`.
- What I saw when I opened it (no score): all four signs whole, none behind the pier; the stone ends at the pier. The cups
  of turns 2, 3, 4 count at 640 wide. The single cup of turn 1 is dark with a small wedge of paint and is the hardest to
  read; the paint of several cups is worn to a part. The water's line is a short stroke at the stone's left half.

## Bakes and disks (MEASURED)

- `t60` (4a7337cc): 10:40:55 to 10:41:11 PM MT; work disk 522 -> 522 MB, memory disk 3,686 -> 3,649 MB; 110 files, 38 MB.
- `t60b` (fe0f1a58, the kept one): 10:43:44 to 10:43:59 PM MT; work disk 522 -> 522, memory disk 3,649 -> 3,612; 110 files, 38 MB,
  under `/dev/shm/far-n4291/t60b`. Laid by `n4291/lay.py`; sums read after the copy: full 7890204914d2..., smaller 22c6004e62e0....
- ONE bake of the kept writing: that two bakes give the same bytes is not measured. And MEASURED the other way for one
  file: in `t60b` the full set's `hanging-roots-thick-right-over-the-murals.glb` differs from the tree's by one number of
  one tangent (0.9713, 0.9712; 2 bytes), where `t59` and `t60` gave the tree's bytes. Not laid; the tree keeps main's file.
- Moved to the memory disk (the disk ask of 10:51 PM MT): `out/work/n3800/page/dist-c636f3d40` (340 MB) and
  `out/work/n4291/t59` (38 MB), now under `/dev/shm/far-n4291/moved/`. Work disk 516 -> 893 MB.
- The merge of main took 6 MB (522 -> 516); after the move: the build 3 MB (893 -> 890), the still, its copies and this record 6 MB (890 -> 884). Lowest figure reached: 516 MB, before the move.

## Slips, told

- A soft reset meant for main `03d3dd398` first landed on the just-fetched main `27ce076aa` for one command; set back before
  any commit, nothing written from it.
- The time "10:38 PM MT" for note n4324 in two bake commits' words was not read from the clock (the note was saved 10:39).
- The bake commit `a7411c6a3` of take 59: its last edit was staged and committed in one call, without a reading call of its own.
- A stray of my measure, `/dev/shm/tmpp2hgaa3x`, was moved to `out/work/n4291/stray-shm-tmpp2hgaa3x/` earlier.
