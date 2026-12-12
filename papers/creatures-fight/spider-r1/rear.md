# The spider's rear pose beside S08 (note n4383, Dec 12, 2026)

Written 1:53 AM MT, Dec 12, 2026, by the creatures' builder. Nothing here is a score.

## Heads

- The take: `agent/creatures-spider-rear`, head `b9a678ce6ad45d9247d409b928ec97b43ccfe12a` (pushed). It is commit `480244336a76ca7864e02939802761e5c9a48a03` with main `7913246f1db215b079e4a1b4225a0048c141bd84` merged in by hand, no conflict.
- Waiting for a ruling, not offered: `agent/creatures-spider-rear-spread`, head `7414fae1e1239b609ecb1f4d1f83964d012a8b27` (pushed, from main `1dff1468c`, main not merged in).

## What the take changes

- `config/showcase.json`, `creatures.spider.build`: `rearPitchDegrees` 55 to 35, `rearLiftM` 0.34 to 0.3, `rearFeetM` `[[1.55, 0.8, -2.1], [1.1, -0.35, -0.55]]` to `[[1.7, 1.6, -1.3], [0.5, -0.4, -1.0]]`. Each Note says since when and what stood before. No new config number.
- `src/creatures/spider/bend.json`: the two rows of the drawn fore legs. First pair: `kneeWay [0.45, 1, -0.5]`, `curlWay [0.5, 1, 0]`, `curlDeg 45`, `tipM [-0.1, 0.1, 0]`. Second pair: `kneeWay [0, 1, -0.5]`, `curlWay [1, -1, 0]`, `curlDeg 40`, no `tipM`.
- `tests/creatures/spider-rear.test.ts`: new, 3 cases. Its one line in `tests/QUICK-SET.txt`, after `spider-person`.
- No line of `rig.ts` or `system.ts`. No standing case edited. The strike's own numbers untouched.

## MEASURED by code in S08's camera (view `spider.test`, preset `roots.rears`, tick 60, the drawn legs)

Places are shares of the frame: width from the left, height from the top. Before is main `7913246f1`, after is `b9a678ce6`; both from `rear/measure-before.txt` and `rear/measure-after.txt`.

| What | Before | After | S08, read by eye |
| --- | --- | --- | --- |
| The feet across the frame, all eight | 0.265 to 0.756, 0.490 | 0.304 to 0.718, 0.414 | fore ends 0.279 to 0.699, 0.42 |
| The feet on the floor | 0.330 to 0.693, 0.363 | 0.330 to 0.693, 0.363 | about 0.27 to 0.735, 0.465 |
| Legs on the floor | 4 | 4 | 4 |
| First pair, knee bend | 116.8 deg | 118.1 and 119.2 deg | one open elbow |
| First pair, knee in the frame | 0.552, 0.180 | 0.579, 0.334 | 0.592, 0.307 |
| First pair, foot in the frame | 0.756, -0.013 (over the upper edge) | 0.718, 0.057 | 0.699, 0.075 |
| Second pair, knee bend | 48.7 deg | 41.7 deg | an arch |
| Second pair, knee in the frame | 0.537, 0.491 | 0.559, 0.268 (the leg's top) | 0.555, 0.278 |
| Second pair, foot in the frame | 0.535, 0.350 | 0.603, 0.408 | 0.583, 0.31 |
| Third pair, knee bend | 53.4 deg | 52.6 deg | wider open |
| Fourth pair, knee bend | 53.2 deg | 51.9 deg | wider open |
| Body pitch | 55 deg | 35 deg | |
| Face in the frame, its height over the floor | 0.506, 0.334; 1.634 m | 0.505, 0.376; 1.385 m | about 0.51, 0.48 |
| Abdomen's far end over the floor | 0.237 m | 0.406 m | |

Told plainly: the spread of all eight feet goes down, 0.490 to 0.414, because the forelegs no longer run straight out over the frame's upper edge; it now stands near what S08 has for its fore ends. The feet on the floor stand as before, 0.363, narrower than S08's.

## What the pair shows, as the builder sees it (no score)

- `rear/rear-S08-beside-before-7913246f.jpg`, `rear/rear-S08-beside-after-b9a678ce.jpg`, `rear/rear-before-beside-after.jpg`: each 1292 by 363, two pictures of 646 by 363 side by side, unmarked, sized by code (`pairs.py`). Ours are the rough tier at 1360 by 765, drawn from the pushed heads with a clean tree. The film tier takes about 37 minutes a picture on this machine; it is drawn on a word.
- After: the forelegs are a wide V with one elbow each, inside the frame; the face is lower and turned more toward the walker; the abdomen shows under the body, its far end 0.406 m over the floor.
- Still unlike S08: the second pair reads as two blunt lobes beside the head, not as slim arches; the hind feet stand narrower than S08's; our spider stands nearer and larger in the frame (the stand stays, by the ruling).

## The new case, `tests/creatures/spider-rear.test.ts`

It finds the view by code (the view of the spider's unit that stands beside a picture of `keys`), takes its camera from `world/layout.json` through `src/build/view-cameras.ts`, and measures the drawn legs.

Held at the view's tick: only the hind pairs' feet stand on the floor; no knee stands open wider than 125 degrees; every raised knee and foot lies inside the frame; the first pair rises from hip to knee to foot and its feet stand at least 0.4 of the frame apart; the second pair's knee is the leg's highest point; the face lies under the first pair's knees; the body's front end points within 60 degrees of the camera (57.4 measured). Through a rear, its strike, a stand-off and the next rear in the test hall: no fault of slide, reach, floor, joint or body.

Red once on eight broken copies: a pitch 1.6 times as steep; first pair's feet held twice as far ahead (leaves the frame, straight at the knee); a lift three times as high; first pair's feet a quarter as far aside; rows that carry the knees down; first pair's feet held under the body's line; the state read half a step after the rise (a hind foot in its step); in the hall, first pair's feet held four times as far ahead.

The numbers 125, 0.4, 60, 1.6, 0.5, 4 and 6000 are the case's own (`OWN`).

## What was run

On `b9a678ce6` (raw logs `rear/rear-quick-b9a678ce6.log.txt`, `rear/rear-slow-b9a678ce6.log.txt`):

- `npx tsc --noEmit -p .` rc 0. `node tools/parts.mjs --check` rc 0.
- The quick list whole: 321 files of 321, 3198 passed, 1 expected fail, 2 skipped, rc 0, 350 s.
- The spider's three slow files: 3 of 3, 36 of 36, rc 0: `spider.test.ts` 29 s, `spider-late.test.ts` 95 s, `spider-mercy-person.test.ts` 127 s.
- `tests/core/page.test.mjs` was not run here: it builds two sites beside each other, and rule 10 does not let this machine do that.

The performer's whole take: no input and no tick of an action changes (MEASURED: the actions of `roots.rears` fall on the same ticks with the numbers of before and of after: rear at 1, strike at 90). The rear looks different in every take that has one.

## What waits for a ruling: the hind feet stepped out wide

Branch `agent/creatures-spider-rear-spread`, `7414fae1e`. On it the hind feet step out as the body rises (new `creatures.spider.build.rearStandRadiusM` [2.0, 1.85]) and step home in the stand-off, and the abdomen hangs turned (`rearAbdomenDegrees` 25). MEASURED there: the feet on the floor 0.494 of the frame apart, hind knees 82 and 74 degrees.

It reads against two standing checks, and `tests/creatures/spider.test.ts` is red twice on it (raw log `rear/rear-slow-7414fae1e-then-480244336.log.txt`, its first run):

1. `tests/creatures/checks.ts` line 523, `const off = dist(f.to, homeOf(world, n, t.spider.body, leg));` with `PLACE_M = 1e-9` (line 457): a foot that plants again in a hold is set down at its place under a standing body. A hind foot that stands 0.6 m out while reared is not. Case: `spider.test.ts` line 238, "plants its feet again in every hold".
2. `tests/creatures/checks.ts` line 678: the abdomen has come back to rest by the end of the rear, rest being no turn. An abdomen held turned is not. Case: `spider.test.ts` line 359, "the abdomen follows through". This one can be dropped from the branch without loss of the spread.

Neither check was edited. The take that is handed in leaves both out.

## Disk

Rule 10 lines of this take: `rear/disk.txt`. Lowest figure reached: work 764 MB, memory 2,581 MB.
