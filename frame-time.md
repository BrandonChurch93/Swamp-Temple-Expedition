# Where a frame's time goes (the deputy's note n3869, 2)

Subject: main 8d45e1c6f, the working build with names kept, a top page 160 x 90 in the workspace's own
Chromium (headless, software drawing, 4 processors). Nothing built on it. No picture opened, none written.

Every number below is MEASURED in the raw logs beside this paper unless it says STATED or UNKNOWN.

## The short answer

A frame here is about 2,240 ms from its start to the next one's start. The page's script is 75 to 79 ms of
that, and the engine's own share of the script is about 11 ms. The page's own thread is idle 98 percent of
the time (39.6 s of 40.25 s sampled). The rest is the drawing side of the browser, working through what the
world's four passes asked of it: the GPU process used 104.5 processor seconds in a stretch of 40.4 s, the
page's process 2.2 s.

Because the clock runs at most 4 ticks for one drawn frame (`clock.maxCatchUpTicks`), and a frame comes every
2.24 s, the world goes 4 ticks in 2.24 s where 60 ticks a second are due: about 3 percent of its speed.

My own line (4 ticks in 33 s on a top page) has a second cause: after `ready` no frame comes at all for a
long while. MEASURED: 0 frames and 0 ticks in the 25.3 s after `ready` (Y-frametime-3-page, stretch A), the
page's thread idle, the GPU process busy at about one processor (28 s in 25.3 s), no callback of
requestAnimationFrame run. Reckoned, not measured: about 31 to 36 s, from the frames counted in the stretches
that followed and their 2.2 s apart. Then the first frame comes and brings 4 ticks.

## The table: one frame, nothing pressed

| Part of the frame | Whose | Script, ms | Drawing side, ms | Draws |
|---|---|---|---|---|
| The ticks (`clock.follow`, 4 of them: `run.goTo`, `seam.step`) | engine | 4.5 | 0 | 0 |
| `showWorld` (`seam.picture`, grey, the frame's list) | engine | 5.8 | 0 | 0 |
| The engine's passes in `renderer.draw` (sum, gather, grade, to the screen) | engine | 1 | 23 | 14 |
| The shadow map, 4096 x 4096, drawn anew every frame (`castShadows`) | world | 10.8 with the next line | 737 | 298 |
| The 16 x 16 target drawn so that the shadows are cast (`castShadows`) | world | (above) | 180 | 137 |
| The mirror, 80 x 45 (`drawCut`) | world | 51 with the next line | 511 | 469 |
| The world, 160 x 90 (`drawCut`) | world | (above) | 714 | 470 |
| All of it | | about 75 | about 2,165 | 1,388 |

- Script: the browser's profiler at 1 ms, Y-frametime-2-page, stretch A (4 frames, 16 ticks), each sum divided
  by 4. With W held (stretch B, 9 frames, 36 ticks) the same parts read 2.1, 6.0, 0.2, 9.0 and 56.2 ms.
- Drawing side: Y-frametime-5-page, stretch D (9 frames). The harness read one pixel back from each target as
  the page left it, and timed the wait: a pixel cannot be answered before the drawing asked of that target is
  done. With the reads in, a frame's script was 2,154 to 2,281 ms (the first, 4,551 ms, carried what was asked
  before the reads began; that falls on the line "screen" in the log, 246 ms a frame, and is no part of a
  steady frame; so do the 369 draws the log gives the screen, which are draws made before the reads were on).
- Whose: the page's own call path at the first draw into each target, in the same log.
- A tick costs 0.5 ms of script (W held) to 1.1 ms (nothing pressed).
- Of the 75 ms of script, 52 ms is three.js laying each draw's program and its numbers (`setProgram` 210 ms
  in 4 frames, `upload` 124 ms of that): 27,150 WebGL calls a frame, of which the calls themselves take 16 ms.
- The drawing side costs 1.1 to 1.5 ms a draw whatever the target's size (the 16 x 16 target: 1.3 ms a draw),
  and 2.5 ms a draw into the 4096 x 4096 one. So here it is the count of draws, not the count of pixels.

## What does not wait, and what is not known

- `finish()` does not wait in this browser: 0.8 ms a frame (Y-frametime-3-page). The read of one pixel does.
- UNKNOWN: what the drawing side does in the stretch after `ready` in which no frame comes. MEASURED of it:
  the page's thread idle, the GPU process at about one processor. Before `ready` the page had waited 22 s in
  96 calls of `getProgramInfoLog` and 2.1 s in 122 of `texSubImage2D`.
- UNKNOWN: every number on a machine that draws with a graphics card. This workspace has none. The 75 ms of
  script would stay script there (less on a faster processor); the 2,165 ms would not stay as they are.
- NOT RUN: any other size than 160 x 90; the frame inside another page; any place but the boat at the landing.

## The one change I would make first

On the engine's side there is one that moves anything: the 4 ticks a frame. The engine's own work is under
2 percent of the frame, so nothing I can save in it is seen. But the cap of 4 decides how fast the world
goes when frames are slow: at this machine 3 percent of real time, and on a machine whose frames are held
by the script alone (75 ms a frame, 13 frames a second) still only 89 percent.

A tick costs 0.5 to 1.1 ms, so 150 ticks a frame (2.5 s of the world) cost 75 to 165 ms of script in a
frame of 2,240 ms, and the world would then go at its own speed here: one walks from the landing in real
time, seen in few frames.

It is one number, `clock.maxCatchUpTicks` in `config/showcase.json`, which is not under my label, and the
kit's sentence on the clock (kit/05-ARCHITECTURE.md line 132, "In live the ticks follow real time in whole
ticks") reads the same before and after. What it changes for the one who walks: keys held are read once a
frame, so a held key then carries the whole frame's time, and a turn of the mouse lands once a frame as
now. The case in src/core/clock.test.ts has its own numbers and proves the same after. It waits on the
lead's word; nothing is built.

Second, also the engine's: `ready` is told 25 s and more before the first frame after it comes. The loading
line could stand until that frame has come.

The frame's own time is the world's side and look's to speak of, not mine: the shadow map drawn anew every
frame with the 16 x 16 pass (917 ms of 2,165), the mirror (511 ms), and 1,374 draws in the four passes.

## The raw logs (red-green/)

- Y-frametime-1-build.txt: the build, rc 0.
- Y-frametime-2-page.txt: frames, WebGL by name, the profiler; 40 s nothing pressed, 20 s W held; rc 0.
- Y-frametime-3-page.txt: processor seconds by process; `finish()` timed (it does not wait); rc 0.
- Y-frametime-4-page.txt: one pixel read back; the half float targets refused (the harness had the format
  and the type the wrong way round), so their time fell to the next target; kept as it ran; rc 0.
- Y-frametime-5-page.txt: the same with the order right, no read refused, and the call paths; rc 0.
- page-frame-time.mjs, -2, -3, -4: the harnesses as they ran. The build is not changed by any of them.
