# n4198: the end list's item 12, the gate's second way at the round door

Written 1:33 PM MT, Dec 11, 2026, by far (the agent scenes_far_builder). Nothing here is called finished: his eye judges.

## The paper

`PAPER-second-way-n4198.md` on the proof branch `agent/scenes-far-proof` 071241d011fec85f5b818d65d5d26c6008c6540d (n4198/, 24 files), mailed 1:19 PM MT. In short: the second way is on main (batches 95, 111, 117); of the list's "84 of 999" the 30 are all through since batch 117; 54 are left, every one at exactly 90 degrees.

## The build: one new case, no standing line touched

Branch `agent/scenes-far-gap-sideways`, head 94ebb95e888bcc55b6f28fc605b9c09b7498b683, one commit on main d67d8569092bb61f3da1780f36d3dcb621ba5464.

| File | Lines in | Lines out | Whose |
| --- | --- | --- | --- |
| src/scenes/escape/gap-sideways.test.ts (new) | 211 | 0 | far |

No file the page loads is touched; no floor and no solid the walk reads moves; no row of the register turns (parts: 2 stand-in, 344 built, 0 fallback, 2 ended, as before).

## What was MEASURED (raw logs on the proof branch, n4198/)

| Run | Head | Command | RC | Reads |
| --- | --- | --- | --- | --- |
| n4198-sideways-1, 1:21:22 to 1:22:17 PM MT | d67d85690, the file untracked | vitest, the new file, one worker | 0 | 4 of 4 |
| n4198-sideways-red, 1:22:46 to 1:23:39 PM MT | d67d85690 under a scratch copy of src/walk/state.ts of 2b721360d^ (the walk before the corner's mend), copied back after | the same | 1 | 1 red of 4: "nobody is left standing", 23 of 455 not through; the tree as before after it |
| n4198-tsc, 1:23:47 PM MT | d67d85690, the file staged | npx tsc --noEmit -p . | 0 | no line |
| n4198-parts-check, 1:23:59 PM MT | the same | node tools/parts.mjs --check | 0 | the register reads as the lists give it |
| n4198-build, 1:25:13 to 1:26:01 PM MT | the same | npm run build | 0 | built in 44.62 s |
| n4198-quick, 1:26:06 to 1:32:02 PM MT | the same | the quick list whole, 303 files | 0 | 303 files, 2911 passed, 1 expected fail, 2 skipped |
| n4198-sideways-head, 1:32:24 to 1:33:15 PM MT | 94ebb95e8, clean | vitest, the new file, one worker | 0 | 4 of 4 |

The case's own lines (n4198-sideways-head):

- 54 walks from 27 places: 0 through, 0 set back, 54 stand: A 27, B 22, C 5, none of the three 0.
- 13 places where one stands, 455 walks from them (W at -85 to +85 degrees, 5 apart): 0 not through.
- In the copy whose side names no point: 149 not through of 455.

## What a visitor gains

Nothing new on the page. What is known now and held by a case: at the round door's last gap a visitor who walks square sideways stands at a side, as at any side of the world, and is not held there: W at any heading to 85 degrees on either side takes him through from each of the 13 places (MEASURED, 455 of 455).

## Not run, and why

- tests/core/page.test.mjs: the change touches nothing the page loads; whether this machine can run it: UNKNOWN.
- The slow guards: no file but the new case changed; the new case runs 44 s and so belongs to the slow list (the deputy's line).
- The sweep of 999 was not run again: its files are the same bytes as at batch 117.

## Open, the lead's to rule

Build 2 of the paper (kind C, the door's point past the gap's line) changes src/scenes/escape/gap-leads.test.ts lines 165 and 169; not begun.
