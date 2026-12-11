# Frame time on the built site, by code alone (note n3805)

TIME: 7:30 PM MT, Dec 10, 2026 (the clock). Nothing was looked at: no screenshot, no picture, no film. One page at a time, with one
slip named at the end. Nothing here is a judgement of the look.

## What was run

- The site: main's head `51821475743f`, built once (`npx vite build --outDir out/work/build-main`, RC 0, 697 files,
  340 MB; free disk 938 MB before, 596 MB now), served on 127.0.0.1.
- The browser: Chromium 159.0.8154.6, the headless shell (Playwright build 1255).
- THE MACHINE HAS NO GRAPHICS CARD. The browser draws by software (ANGLE, Vulkan, SwiftShader) on 4 CPUs (Xeon
  2.90 GHz under KVM). Every frame time below is a software frame time. It is NOT a visitor's frame time.
- The address of a cell: `?mode=live&tier=<tier>&preset=<scene>&device=desktop`. The page's own frames were
  counted by its own clock (`performance.now` at each `requestAnimationFrame`), at rest and while the driver
  moved the mouse to turn the walker. The driver: `page-frames.mjs`.

## 300 frames were not reached

At 0.3 to 2.3 s a frame, 300 frames a cell is 80 s to 11 minutes a cell, twice a cell, 32 cells. I counted the
frames of 7 s a cell (3 to 27 frames) at the lowest tier, at a window of 160 x 90. MEASURED: the means stand on few
frames. In twelve cells the worst frame is within 7% of the mean; in the four rooms it is 1.15 to 2.04 times the
mean (roots 1.23, flooded 1.15, heart 1.64, the side room 2.04).

## The table: the lowest tier (`rough`), window 160 x 90, on this machine

Script CPU: the time the page's own thread spent in script a frame, in the thread's own time (waits on the graphics
side are not in it). It is the one number here that a graphics card does not change.

| scene (preset) | frame at rest, ms | a second | frames counted | script CPU a frame, ms | frame turning, ms | script CPU turning, ms | page ready, s |
|---|---|---|---|---|---|---|---|
| start | 2170 | 0.46 | 4 | 73.6 | 2174 | 72.2 | 11.5 |
| landing | 2227 | 0.45 | 4 | 78.6 | 2240 | 76.8 | 3.8 |
| boardwalk | 2276 | 0.44 | 4 | 67.2 | 2322 | 96.8 | 7.9 |
| crossing | 2207 | 0.45 | 4 | 61.5 | 2329 | 92.8 | 7.6 |
| causeway | 1941 | 0.52 | 4 | 62.5 | 1949 | 62.0 | 8.6 |
| gate | 1847 | 0.54 | 4 | 55.3 | 1959 | 52.9 | 12.3 |
| logrun | 1774 | 0.56 | 4 | 53.8 | 1781 | 51.5 | 12.2 |
| roots | 635 | 1.58 | 12 | 16.8 | 666 | 22.7 | 17.4 |
| flooded | 689 | 1.45 | 11 | 22.8 | 732 | 30.6 | 9.3 |
| sideroom | 268 | 3.74 | 27 | 9.3 | 289 | 10.6 | 4.7 |
| heart | 689 | 1.45 | 11 | 20.9 | 708 | 25.7 | 16.2 |
| escape | 2005 | 0.50 | 3 | 89.4 | 1958 | 74.8 | 6.5 |
| escape.start | 1974 | 0.51 | 3 | 94.5 | 1999 | 83.7 | 6.3 |
| alligator | 2179 | 0.46 | 4 | 72.0 | 2204 | 78.9 | 8.2 |
| spider | 2170 | 0.46 | 4 | 72.3 | 2146 | 78.8 | 4.6 |
| hands | 2143 | 0.47 | 4 | 71.2 | 2151 | 77.8 | 4.6 |

- MEASURED: every scene is under 30 a second at the lowest tier ON THIS MACHINE (0.44 to 3.7 a second).
- UNKNOWN: any scene's frame rate on a visitor's machine. This run cannot tell it.
- MEASURED, the window's size: the landing at 1280 x 720, `rough`: 12,138 ms a frame (2 frames), against 2,227 ms
  at 160 x 90. So about 2 s of a frame outdoors does not come from the window's pixels on this machine.
- `alligator`, `spider`, `hands`: their numbers are near the landing's. Where those presets stand the walker is NOT CHECKED.

## The highest tier (`film`)

- The landing, 160 x 90: the page was not ready in 240 s. No number.
- The side room (the cheapest scene), 160 x 90: 9,401 ms a frame at rest (5 frames), script CPU 50.9 ms; against
  268 ms and 9.3 ms at `rough`: 35 times the frame, 5.5 times the script.
- NOT TRIED: the other scenes at `film` (each would wait minutes for its first frames here). The page takes
  `rough` unless the address names another tier, so a visitor is at `rough`.

## What carries over to a visitor's machine: the script

- MEASURED: in twelve of the sixteen cells (all but the four rooms: roots, flooded, the side room, the heart) the
  script alone takes 54 to 95 ms a frame on this CPU, at rest: by the script alone 10 to 19 frames a second here,
  whatever the graphics side does. In the four rooms: 9 to 23 ms.
- UNKNOWN: the same on a visitor's CPU. A core three times as fast would stand at 18 to 32 ms in those twelve: near
  the 30 a second line. I name it a LIKELY finding for the aim, not a measured one.
- MEASURED, where it goes in the landing (the browser's own profiler, 12 frames, ms a frame, by the wall):
  the look's sample 54.3, of which three.js's drawing 53.3 (about 1,390 draws a frame over the shadow's pass, the
  mirror's and the world's; setting the program for a draw 39.9: handing over the numbers 18.6, finding the
  program 12.4); the shadow's pass 9.4; making the picture's list 8.0; the tick 4.0. Beside these: the garbage
  collector 14.8, the browser's own code 26.9.
- MEASURED, the escape: about 1,740 draws a frame and 130,000 numbers of matrices a frame (the landing: 1,370 and
  27,000). By the wall the script there waits 2.2 s a frame on the software graphics side; in the thread's own time
  it is 77 to 95 ms. STATED: the escape's list holds every area of the way out.

## Not mended, and why

- The order: a scene under 30 a second at the lowest tier is a finding; mend the cheapest cause in my own files.
  Every scene is under 30 here, and the cause here is the machine (software drawing), not a file.
- The cheapest cause I can name in my own files: `src/world/outside.ts` draws the mirror's pass with a mist and
  one cutting plane and the world's pass with neither, so three.js finds the program anew for every thing at every
  pass (12.4 ms a frame of 67.5 in the landing). STATED, not proven: I read it from three.js's rule, I did not try it.
- I did not change it: its gain on a visitor's machine is UNKNOWN, it would change how the passes are drawn, and no
  look may be judged now. It waits for the helper's word.

## One slip

- At about 6:20 PM MT a run I had started stood alive beside the next one for about 15 s (two pages at once). I
  ended the older one; its numbers are not used. The table was run again later, alone.
- The driver's own close did not return on this machine; each run was ended after its last line.

## Files beside this paper

`page-raw.log` (WHO, HEAD, COMMAND, RC; every cell's line; the profile; the counts), `page-frames.mjs`,
`page-profile.mjs`, `page-count.mjs` (the drivers, as run from `out/work/page/`).
