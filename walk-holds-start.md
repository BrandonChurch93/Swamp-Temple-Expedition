# Hand-in: the walk holds its start until the loading line is gone (landing-1)

FIRST LINE, for the lead's ruling: three OLD cases of tests/core/page.test.mjs go red with this mend and wait
on the branch; and the mend touches the kit's sentence "In `live` the ticks follow real time in whole ticks."
(kit/05-ARCHITECTURE.md, line 132), by the lead's own word of Dec 11, 8:37 PM MT.

Engine builder, written 11:28 PM MT, Dec 11. Nothing is marked built or complete. Nothing lands but on the lead's word.

## The branch

agent/core-walk-holds-start, head 6986114d816e8128d334991c15b0d1cc43c9c99a: main 4bf39c647 merged in (two
record files of the kit alone). Its commits: 2c8a3adef (the cases alone, red), cadfd4223 (the mend), the merge.

## What a visitor gains

The walk no longer goes on unseen while the page loads. Before: the page's clock followed real time from the
display's first frame, so the walker's rig went by itself from z 75.611 at tick 0 to z 67.611 at tick 604 while
the loading line stood (fault row landing-1 of kit/FAULTS.md; MEASURED on a local page, the working build of
966f09e80, probes 11 and 12 of the band). After: while the cover of the loading line stands no tick runs and
the mouse is not heard; the first picture a visitor sees is the walk at its start, and the ticks follow real
time from the frame after it.

## What changed

- src/capture/loading.ts: the class StartHold, asked once at each frame of the display before its ticks.
- src/capture/interface.ts: the option `covered`; the live loop runs no tick at a frame the hold keeps, and
  the device hears no mouse meanwhile (as under a pause). The frames are drawn as before, so the line can go by
  a frame drawn through.
- src/main.ts: hands `covered` (the stage carries the class of the cover).
- A page without a line (every mode but live; the plain address is live) begins as it did: only the display's first frame runs no tick,
  and that frame has no time behind it.

## Tests, by additions only (two files touched)

- tests/core/loading.test.ts: four new cases of StartHold. No old line changed.
- tests/core/page.test.mjs, part `window`: one new case on the site as it ships, its load held by code and its
  frames handed out a tenth of a second apart. No old line changed.

## Red and green, MEASURED (raw: red-green/walk-holds-start/ beside this paper)

| Head | Command | rc | Count |
|---|---|---|---|
| 2c8a3adef, the cases on the old page code | npx vitest run tests/core/loading.test.ts | 1 | 4 failed, 4 passed: "StartHold is not a constructor" |
| 2c8a3adef | env PAGE_PART=window npx vitest run tests/core/page.test.mjs | 1 | 1 failed, 39 passed: the new case, "the load held, frame 2 handed out 100 ms after the one before: the tick of the walk under the loading line: expected 4 to be +0" |
| cadfd4223, the mend | npx vitest run tests/core/loading.test.ts | 0 | 8 passed |
| cadfd4223 | env PAGE_PART=window npx vitest run tests/core/page.test.mjs | 1 | the new case green; 2 OLD cases red; 38 passed, 2 failed |
| 6986114d8, the head | npx vitest run tests/core/loading.test.ts tests/core/loading-first-frame.test.ts tests/core/no-wall-clock.test.ts | 0 | 16 passed |

## The slow file, whole, part by part on cadfd4223 (walk-holds-start-parts.txt)

tests/core/page.test.mjs, 111 cases: 108 passed, 3 failed, 0 skipped.

| Part | rc | Passed | Failed |
|---|---|---|---|
| window | 1 | 38 | 2 |
| world.state | 0 | 17 | 0 |
| world.hook | 0 | 7 | 0 |
| world.autopilot | 0 | 4 | 0 |
| emulator | 0 | 15 | 0 |
| faults | 1 | 5 | 1 |
| capture | 0 | 4 | 0 |
| world.look | 0 | 4 | 0 |
| world.models | 0 | 9 | 0 |
| world.particles | 0 | 1 | 0 |
| world.ships | 0 | 3 | 0 |
| world.sound | 0 | 1 | 0 |

The head differs from cadfd4223 by two record files of the kit; the page file was NOT RUN again on the head.

## The three old cases that are red, for the lead's ruling

1. window: 'a turn of the head leaves no trail in what a page gathers ...': "a frame of the page runs one
   tick: expected +0 to be 1".
2. window: 'what moves by itself leaves no second outline in what a page gathers ...': "expected
   [ +0, +0, +0, 4, 8 ] to deeply equal [ +0, 4, 8, 12, 16 ]".
3. faults: 'holds the world and says so, and the drawing goes on when it is given back ...': "the ticks go on
   from where they stood: expected +0 to be 1".

Each opens a live page, holds its frames and counts ticks at once, under the loading line. That the ticks run
under the line is what they lean on, not what they say they prove (STATED, my reading). I edited none. The
smallest edit I can name is one added line in each, after `await holdFrames(page);`: frames until the line is
gone, by the file's own helper framesUntil. It is written out in red-green/walk-holds-start/old-cases-proposed.txt
and is NOT APPLIED and NOT RUN. The other way is to rule the mend out; I know of no mend that holds the walk
under the line and leaves these three green.

## The kit's sentence

"In `live` the ticks follow real time in whole ticks." My view, STATED: not bent. The ticks still follow real
time in whole ticks from the walk's first tick; what moved is when that first tick is: when the visitor can
see the walk, not when the page was opened. The lead rules.

## Not run, and why

- The 42 frames again, with the pale rows counted: NOT RUN. It needs a working build and a page run, and rule 10
  as sent at 11:23 PM MT stops a heavy step under 2,000 MB free on the memory disk: 1,316 MB are free there.
- The proposed edit of the three old cases: NOT RUN, for the same reason and because it waits for the ruling.
