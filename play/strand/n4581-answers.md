# n4581, near's answers (written Dec 12, 2026, 9:53 AM MT, clock). READ by code only unless marked.

## 1. What ends the hold (main e2691123f; nothing run)
- The hold: `StartHold.frame()` (src/capture/loading.ts 71-90; line 87: it holds while `covered()` answers true), asked once a frame in src/capture/interface.ts 1406; line 1410 hands the clock nought while it waits.
- `covered` (src/main.ts 96): the element `stage` carries the class `covered`.
- The class goes in `loaded()` alone (src/main.ts 70-74), with the loading line.
- `loaded()` is called when `firstFrameAfter` comes (src/main.ts 110; src/capture/loading.ts 48-57): after `ready`, one display frame, at the second a fence is laid on the drawing side (`drawnThroughMark`, 107-108, `fenceSync`), and from the third frame on the fence is asked at each frame (51); the first yes (115, `SIGNALED`) ends it. A failed world, a lost context or no fence end it at once. No clock is read and there is no time limit.
- Why the line stands 41 to 63 s after ready: the wait is the drawing side working off the world's first draw (programs made, buffers and pictures handed over), and the display's frames coming late meanwhile. The file's own note (loading.ts 37-41) MEASURED in software drawing 23 s to the next frame and 34 s more to drawn through, 57 s. UNKNOWN by reading: how the 41, 61 and 63 s split between late frames and the fence, and why the scratch run was shorter.

## 2. The case (branch agent/scenes-near-strand-view, head 26d574210901743e0de372772239bcb7d596bb75, on f266cbd41; 2 files: src/scenes/crossing/models.test.ts, src/scenes/REPORT-near.md)
- Before (f266cbd41): the 13 trunk files wear a sheet of their own, of the folder's size, strand only where the folder's has it, its strand at least 1.5 times as light; a copy that wears the folder's sheet is found.
- Now: all of that unchanged, and beside it the sheet's middle level run through each trunk's measured view is at most 2 px (S03's middle). No bar lighter, no check dropped; one check added. The broken copies now must show the run fault too (counts 2 and 13 + 11).
- MEASURED 9:50 AM MT, before n4581 arrived: the case alone, on the take's files 10 passed (RC 0), on main's rows 1 failed, 9 passed (13 lightness faults, 11 run faults). tsc RC 0, parts --check RC 0. The quick list and person-coarse did NOT run on 26d574210 (free 637 MB less the list's peak 145 = 492, under 500; then n4581's "NOTHING RUN").
- Take 181 reads 2 px through all eleven views: at the number's edge. Take 180 reads 1 or 2. Told plainly.
- f266cbd41: parents 1257ac4de (mine) and main e2691123f; against main 9 files, 257 insertions, 19 deletions, all of the strand; every commit of it not in main is by this builder (as Brandon Church). The wisps (f7766083e) are in main already.

## 3. Unmarked pictures on the report branch (play/strand/, size by code)
- Take 181 beside S03, crossing.test: strand-trial-181-crossing.test-beside-S03-phone-844.png, 844 x 283. Trial 181's sheet is take 181's (sha256 c79e2767..., both heads).
- Take 181 beside S01, landing.test: strand-trial-181-landing.test-beside-S01-phone-844.png, 844 x 283.
- Take 180 beside take 181, cuts: ...-take-180-and-trial-181-left-cut-phone-844.png and -right-cut- (844 x 273), landing top cut (844 x 162).
- The state before (the wisps' head, whose moss is main's), only in cuts beside take 180: strand-180-wisps-head-and-take-180-left-cut-phone-844.png, -right-cut- (844 x 317); landing: strand-180-landing-177-and-take-180-top-cut-phone-844.png (844 x 162).
- NOT there: main whole beside S03 or S01, and main beside take 181 in one picture. No still of main's head e2691123f exists. On disk, 2,720 x 1,530, unmarked: out/work/near/mends/wisps-179-head-crossing.test.png (before), strand-trial-181-crossing.test.png, strand-trial-181-landing.test.png. A side by side from those needs no new still: under 1 MB written. A landing still of the state before at whole size: to be looked for; a new still needs a built site (free 637 MB; peak 145).
