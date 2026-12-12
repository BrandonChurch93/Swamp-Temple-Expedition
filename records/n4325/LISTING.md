# n4325, term 2: the listing of the three folders, before anything goes

Hands builder, Dec 11, 2026, Mountain Time from the clock. Read only: `du`, `find`, `stat`, `readlink`, `comm`. Nothing removed, nothing moved.

Read first, as term 1 asks: `kit/addenda/002-this-chat-first-cap-compilation.md`, Part A, rule 5 (line 44), and `kit/addenda/004-the-card-second-version.md`, rule 10 (lines 63 to 69) with its line 139.

FINDING: nothing protected is inside any of the three. No sound file, no film or clip file, no `.git`, no link of any kind, no Blender file. Every file is a file of a built site (`vite build`) or a file the test named writes into its site: see "names that today's dist does not hold" below, each accounted for.

What made each, and what makes it again (the tests' own lines):
- `/dev/shm/hands-suite/work/test-site`: `tests/core/site.test.mjs` (its `dist`, `decoder-dist`, `working-dist`: lines 13, 112, 342). Again: `npm test -- tests/core/site.test.mjs`.
- `/dev/shm/hands-suite/work/test-page`: `tests/core/page.test.mjs` (its `dist`, `dist-light`, `built.json`: lines 201, 291; it writes the takes `core-test*`, the folder `models-of-the-tests` and `public/test-state` into its sites). Again: `npm test -- tests/core/page.test.mjs`.
- `/dev/shm/hands-suite/work/test-hands-route`: `tests/hands/route-emulator.test.mjs` (its `dist`: line 48). Again: `npm test -- tests/hands/route-emulator.test.mjs`.
They stand on the memory disk because my suite of the morning of Dec 11 ran with `out/work` linked there (`/dev/shm/hands-suite/link-out-work`, 2:54 AM). Today each test builds under `out/work/` on the work disk.

"Today's dist" is the repo's `dist` as built at 10:33 PM from main 03d3dd398 (`npm run build -- --mode working`).

## The listing, as the script wrote it (`/tmp/next/list325.sh`, in this folder as `list325.sh`)

## /dev/shm/hands-suite/work/test-site
du -sm: 1015 MB
files: 2086; folders: 70; other kinds (links, pipes, devices): 0
top: working-dist (d, 2026-12-11 04:57) decoder-dist (d, 2026-12-11 04:57) dist (d, 2026-12-11 04:57) 
sound files (wav mp3 ogg oga flac m4a aac opus aif aiff wma mid): 0
film or clip files (mp4 mov webm mkv avi m4v gif mpg mpeg ts y4m): 0
a .git (any kind): 0
links: 0; links leading out of the folder: 0
Blender files (.blend .blend1 .blend2): 0
kinds of file by ending: glb 1707; png 285; json 72; js 15; txt 3; html 3; wasm 1; 
  decoder-dist: 337 MB, 692 files, newest 2026-12-11 04:57, oldest 2026-12-11 04:57; names that today's dist does not hold: 2
  dist: 340 MB, 697 files, newest 2026-12-11 04:57, oldest 2026-12-11 04:57; names that today's dist does not hold: 7
  working-dist: 340 MB, 697 files, newest 2026-12-11 04:57, oldest 2026-12-11 04:57; names that today's dist does not hold: 7

## /dev/shm/hands-suite/work/test-page
du -sm: 678 MB
files: 1413; folders: 51; other kinds (links, pipes, devices): 0
top: built.json (f, 2026-12-11 03:44) dist-light (d, 2026-12-11 03:55) dist (d, 2026-12-11 03:49) 
sound files (wav mp3 ogg oga flac m4a aac opus aif aiff wma mid): 0
film or clip files (mp4 mov webm mkv avi m4v gif mpg mpeg ts y4m): 0
a .git (any kind): 0
links: 0; links leading out of the folder: 0
Blender files (.blend .blend1 .blend2): 0
kinds of file by ending: glb 1152; png 190; json 52; js 13; txt 2; html 2; gz 2; 
  dist: 340 MB, 702 files, newest 2026-12-11 03:49, oldest 2026-12-11 03:41; names that today's dist does not hold: 12
  dist-light: 338 MB, 710 files, newest 2026-12-11 03:59, oldest 2026-12-11 03:42; names that today's dist does not hold: 20

## /dev/shm/hands-suite/work/test-hands-route
du -sm: 340 MB
files: 697; folders: 24; other kinds (links, pipes, devices): 0
top: dist (d, 2026-12-11 07:11) 
sound files (wav mp3 ogg oga flac m4a aac opus aif aiff wma mid): 0
film or clip files (mp4 mov webm mkv avi m4v gif mpg mpeg ts y4m): 0
a .git (any kind): 0
links: 0; links leading out of the folder: 0
Blender files (.blend .blend1 .blend2): 0
kinds of file by ending: glb 569; png 95; json 24; js 7; txt 1; html 1; 
  dist: 340 MB, 697 files, newest 2026-12-11 07:11, oldest 2026-12-11 07:11; names that today's dist does not hold: 7

## The names that today's dist does not hold, each with its size

The `assets/*.js` and `.wasm` are the bundles of the build, named by a sum of their bytes, which moves with the code; the `takes/core-test*`, `models-of-the-tests/*` and `public/test-state/*` are written by `tests/core/page.test.mjs` (the words `core-test`, `models-of-the-tests`, `test-state` stand in that file and in no other test of `tests/core`).

### test-site/dist: names that today's dist does not hold
./assets/_virtual_showcase-world-BMv0eYZg.js (1417335 bytes)
./assets/index-zeiuB360.js (8768 bytes)
./assets/interface-DnawByIc.js (57726 bytes)
./assets/random-Cx10-bVT.js (605167 bytes)
./assets/testscene-pYW6jMUV.js (28530 bytes)
./assets/walked-By5h7iMH.js (222726 bytes)
./assets/world-D6Us19IT.js (1468830 bytes)
### test-site/decoder-dist: names that today's dist does not hold
./assets/basis_transcoder-VXdx5NbI.wasm (527333 bytes)
./assets/index-teaJ3KIO.js (756 bytes)
### test-site/working-dist: names that today's dist does not hold
./assets/_virtual_showcase-world-BMv0eYZg.js (1417335 bytes)
./assets/index-JjEggJml.js (8768 bytes)
./assets/interface-ld9SVOuF.js (57549 bytes)
./assets/random-Cx10-bVT.js (605167 bytes)
./assets/testscene-pYW6jMUV.js (28530 bytes)
./assets/walked-Dk1wgjG6.js (222726 bytes)
./assets/world-D6Us19IT.js (1468830 bytes)
### test-page/dist: names that today's dist does not hold
./assets/_virtual_showcase-world-2gBHknyy.js (1416407 bytes)
./assets/index-CMfJH8yi.js (7882 bytes)
./assets/interface-Dyg_jGUR.js (53693 bytes)
./assets/random-Cx10-bVT.js (605167 bytes)
./assets/testscene-pYW6jMUV.js (28530 bytes)
./assets/walked-D72Zdq8d.js (222139 bytes)
./assets/world-uakt4UiW.js (1468042 bytes)
./takes/core-test-cut.take.json.gz (160 bytes)
./takes/core-test-none.json (62 bytes)
./takes/core-test-packed.take.json (320 bytes)
./takes/core-test.take.json (1287 bytes)
./takes/core-test.take.json.gz (320 bytes)
### test-page/dist-light: names that today's dist does not hold
./assets/index-CM3Vg8WR.js (7885 bytes)
./assets/interface-DG4vB-0W.js (53687 bytes)
./assets/light-scene-D9jBV38B.js (2959 bytes)
./assets/page-seam-BD-ZcFGQ.js (485028 bytes)
./assets/random-C2g872CC.js (600324 bytes)
./assets/world-D6NFrk6m.js (781398 bytes)
./models-of-the-tests/carried.glb (1552 bytes)
./models-of-the-tests/hooked.glb (1736 bytes)
./models-of-the-tests/leaning.glb (1552 bytes)
./models-of-the-tests/masked.glb (1736 bytes)
./models-of-the-tests/order-first.glb (1552 bytes)
./models-of-the-tests/order-second.glb (1552 bytes)
./models-of-the-tests/parts.glb (1700 bytes)
./models-of-the-tests/skinned.glb (2408 bytes)
./models-of-the-tests/straight.glb (1552 bytes)
./models-of-the-tests/tier-blue.glb (1552 bytes)
./models-of-the-tests/tier-green.glb (1552 bytes)
./models-of-the-tests/tier-own.glb (1552 bytes)
./models-of-the-tests/unskinned.glb (1416 bytes)
./public/test-state/skinned.glb (2192 bytes)
### test-hands-route/dist: names that today's dist does not hold
./assets/_virtual_showcase-world-B-ZtJDLu.js (1418099 bytes)
./assets/index-CWQZw5M_.js (8768 bytes)
./assets/interface-CZLYOEe6.js (59752 bytes)
./assets/random-Cx10-bVT.js (605167 bytes)
./assets/testscene-pYW6jMUV.js (28530 bytes)
./assets/walked-DqYIUYzR.js (222879 bytes)
./assets/world-Cy-fBuT-.js (1470179 bytes)
