# n4570: the red of tests/creatures/live-page.test.mjs on 1b9ffa497, points 2a and 2b, by reading only

Written Dec 12, 2026, 9:27 AM MT by near. Nothing was run for this. Grades: MEASURED (another builder's raw log), READ (the code at 1b9ffa497, by file and line), RECKONED (my arithmetic), UNKNOWN.

## 2a. Does the world's tick run in the live page of the built site when a visitor starts it? TRUE by a green case

- Case: "while the loading line stands the walk holds its start, in a window of 1280 by 835 through a load held by code, each frame handed out 100 ms after the one before: with the world's files waiting and with the world ready the walk is at tick 0 and the walker where the page was opened; when the line is gone the walk is still at that start, and the frames after it run their ticks".
- File: tests/core/page.test.mjs, lines 5503 to 5552 (mail 90 said 5503-5556 and 5542-5547: off by a few lines, mended here).
- Raw line: agent/sound-report 14f9afac5, records/n4536/page.log, line 163: the check mark and 150229ms. The file: RC 0, "Tests 111 passed (111)", 2,017 s, on 1b9ffa497 (MEASURED at sound, records/n4536/page.meta).
- The numbers: the log prints no tick. The case's own lines hold it (READ): 5509 and 5516 tick 0 under the line; 5543 the first frame with ticks after the line went is above 0, 5544 at most STEP_TICKS (60 Hz x 100 ms = 6); 5547 the next frame above that, 5548 at most 12.
- How it starts (READ): openAt({ mode: 'live', tier: 'rough' }, frames held and load held by code, 1280 by 835), site 'shipped' = a plain vite build under out/work/test-page/dist (lines 201, 236, 317). No scene, preset or device in the address. No headset is offered, so no start panel: "The line is gone: the walk begins by itself" (line 5535).
- What is NOT a visitor's in it: the file hands out the display's frames itself (window.frame) and holds the load by code; the drawing is by processors; the tier is rough.
- A second reading, from the red file itself (MEASURED, my rerun, play/slow-1b9ffa497/rerun-raw-...log): case 2 read 1,176 ticks after 440 frames, same site, address with preset and device=desktop. The tick ran there too.
- The other logs named: engine's page5 files (tests/hands/reading-places, desk-run, page, emulator) and perform's (route-emulator, reading) open the page in mode=capture and step it by window.showcase.step (READ, the files' openings); tools' third (tests/core/hint-session-emulator) opens mode=live but steps by showcase.step. None of those runs the page's own frame. Tools' determinism, preset, seq: not read.

## 2b. The hold at boardwalk.end, and 1,176 at roots.fallen

Both are a hold the page makes on purpose that the file does not answer. No stop that nobody asked for is read.

- The page (READ): src/capture/loading.ts 58-90, class StartHold, "the lead's word of Dec 11, 2026, 8:37 PM MT: 'the walk holding its start until the loading line is gone'". src/capture/interface.ts 1402-1411: while the cover stands, `if (waits) elapsed = 0;` so clock.follow runs no tick; the frame is still drawn. src/main.ts 96 and 110: the cover goes by firstFrameAfter with drawnThroughMark, that is at the third frame after ready at the earliest, and only when the drawing side's fence says the first drawn frame is through (loading.ts 35-56: "measured in software drawing: the frame after it came 23 s later, and the drawing was through 34 s after that").
- The file (READ): unchanged since 74aaef07c (Dec 10, 11:37 PM MT), before the hold. openLive (lines 116-132) hands out one frame and returns; its comment: "The page's first frame begins its clock: no tick runs in it." Each case then counts every frame from there and asks `s.tick - from > frames * config.clock.maxCatchUpTicks` (lines 252 and 313; 4 a frame), with at most MOST_FRAMES = 500 frames (line 57). It never waits for the line to go and does not read whether it stands.
- Case 1, boardwalk.end, 0 ticks after 500 frames (mine and sound's): all 500 frames were handed out while the walk held its start (RECKONED from the code and the 0; the log does not print whether the line stood). The page said no error and named no fault: those two lines of the case (248, 249) passed before the one that failed.
- Case 2, 1,176 at roots.fallen after hit 4 of 4 (mine, both runs): the loop ends when the spider has fallen (line 286), and it had: the fight was fought and won in the frames after the line went. 1,176 = 98 frames x 12 ticks (RECKONED), so the walk held through about 336 of 434 frames (first run) and 342 of 440 (rerun). The bar 1,736 / 1,760 is 4 x all frames, the held ones with them. Sound's case 2 timed out at 900,000 ms instead: the same loop on a slower drawing (RECKONED).
- UNKNOWN, and what would settle it: the frame at which the cover left, per case. One read by code at sound (not here): after each frame, `document.getElementById('stage').classList.contains('covered')` and state().tick.

## The records: the last green head

- 1b125ef1c (committed Dec 11, 8:42 PM MT): agent/perform-report 3f86e3360, report.md line 58: "9:26 PM MT, Dec 11 ... The slow set on 1b125ef1c (n4274, n4287) ... the live-page file 'Tests 2 passed (2)'"; line 186: RC 0, 2 passed, 401 s. Before it green on 2f62d0b37 (407 s) and f4be589b9 (455 s), light-gate-*.txt. No later green is in sound's, the engine's, tools', perform's or my records.
- 1b125ef1c is in main's line and does not hold cadfd4223. 219 commits lie from it to 1b9ffa497. Of them (git log, no merges, by path):
  - the tick's start: cadfd4223 (Dec 11, 10:54 PM MT) "Engine: the walk holds its start until the loading line is gone"; 1c97989c0 (Dec 12, 1:07 AM MT) "The walk holds its start: the page's own frame follows in its one standing line again". Paths read: src/capture/loading.ts, interface.ts, catch-up.ts, pause.ts, desktop.ts, src/main.ts, src/core/clock.ts, index.html.
  - the states (src/walk/table.ts, state.ts, systems.ts): none.
  - the file itself, tools/lib/browser.mjs, tools/lib/serve.mjs, tests/creatures/hall.ts: none.
  - his placing: world/layout.json and config/showcase.json have nine commits (480244336 the spider's rear pose; a630ae9d6, 168000401, 8ab16bc30, b9ece3654, 5bb09fc38, e697b4cf7, e8ec4e1b2 the torrents; 334d3e54b hands.build.fingerPartDeg). Which keys they moved was not read; none is named as a set-back point's.
  - the fight's end, src/creatures: 480244336, 6f2c9e27c, e447d7cd1, 5b50f8b4f, ea512abc9 (spider's pose, legs, body, thinner file); 62f15569a, 9963aa7aa (alligator trials). The fight still ended at hit 4 of 4 in both of my runs.

## Where the cause sits

In the file's count against a hold the page makes on purpose (cadfd4223, the lead's word of Dec 11, 8:37 PM MT). The machine sets only how many frames the hold lasts. READ and RECKONED, not proven by a run.
