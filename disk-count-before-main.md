# What the 42 frames, the one probe at ratio 2 and the two page parts will write

Engine builder, written 12:56 AM MT, Dec 12, for the deputy's note n4386. Nothing was built and nothing was removed or moved for
this paper. Scripts, both reading only: red-green/disk/store-count.mjs, red-green/disk/profile-size.mjs.

## The disks as read (MEASURED, df -m)

Work disk 629 MB free (floor 500, so 129 over it). Memory disk 2,671 MB free (floor 2,000, so 671 over it).

## What each step writes

| Step | Work disk | Memory disk |
|---|---|---|
| The working build of the landed main (npm run build -- --mode working, in out/work/wt-play; its dist is a link to /dev/shm/play-dist) | the store of packed models, see below: 0 MB for the head of today | about 342 MB, written after the 361 MB that lie there are emptied (vite.config.ts line 237, emptyOutDir) |
| The 42 frames (out/work/scratch/cover-steps.mjs) | one file of numbers under out/work/cover, 0.02 MB (the two before: 19,409 and 19,711 bytes); no picture is written | none |
| The one probe at ratio 2 (red-green/band/band-inputs.mjs) | one file of numbers under out/work/band, under 0.2 MB (probe 12, the same steps: 77,917 bytes); no picture | its log, under 1 MB |
| The parts window and faults of tests/core/page.test.mjs | the raw log, under 0.1 MB | two sites, 344 and 342 MB, each written after the one that lies in its place is emptied (the file's line 317 and 318, --emptyOutDir; out/work/test-page of the tree is a link to /dev/shm/test-page) |
| The browser of each of the three | its own folder under /tmp, MEASURED 2.4 MB at most while one built site stood open for a minute, gone when it closes | none |

Sum, STATED from the above: work disk under 3 MB while a step runs and under 0.5 MB kept; memory disk about
19 MB fewer than now, and at no time more than now, since each folder is emptied before it is filled.

## The store of packed models: a write of the build on the work disk

Every build packs the site's models and keeps each packed model in node_modules/.cache/showcase-packed-models of
the checkout (src/build/pack-site.ts line 42 on; the tree's node_modules is a link to the checkout's). That is the
work disk. A model whose bytes changed gets a new file there at its packed size; the old one stays.

MEASURED by store-count.mjs in the tree at 6a44a9dec: 576 models in git, 403 MB plain; 575 have their file in the
store (236 MB); the one without is tests/core/packed/sheet.glb, 1,948 bytes, which is in no site. So a build of
today's head adds nothing. The store in all: 2,322 files, 1,442 MB; 1,747 of them, 1,206 MB, belong to no model
of this head (models as they were on older heads, or on other branches).

On the landed main I run store-count.mjs before the build: the plain size of the models without a file is the
most the build can add. If that would bring the work disk under 500 MB I do not start, and ask.

## What could go, if room is wanted (nothing touched; the lead's word and the removal rules first)

| Path | Size | What it is |
|---|---|---|
| node_modules/.cache/showcase-packed-models, the 1,747 files no model of 6a44a9dec takes | 1,206 MB | a store a build fills again: a file missing costs packing time, nothing else. Other branches' models may take some of them; UNKNOWN which |
| /tmp/playwright_chromiumdev_profile-* | 57 folders, 111 MB | browser folders left by runs that were stopped, Dec 3 to Dec 11, 9:19 PM MT; no browser runs now (pgrep: 0). Whose runs: UNKNOWN |
