# n4083: the harness page widened, and a build stopped at the floor (3:45 AM MT, Dec 11; walk_builder)

## 1. The harness (ASK 14)
- Branch agent/walk-harness-wide, head 4ddc05635e6ed4145e1645aaed717c8a40345803, off main 9828fd4f8.
- tests/walk/person-page.mjs alone: 28 lines in, 5 out. No expectation, no product page, nothing under tools/ changed.
- What it does: the mouse person's summed moves over the ticks to be driven are read first; the window is so many
  times 800 by 450 that it holds them with 200 px on every side, the device's scale 1 over that number (so the
  capture's picture, fitted "never larger than its own pixels", still fills the window and the fill check holds
  unchanged); his pointer starts where the way sits about the middle. The keys person's window is as it was.
- MEASURED in node (span-probe-9828fd4f8.txt): the whole take, 41,152 ticks, 37,626 moves; the way is 4,395 px
  across (-1,384 to 3,011) and 2,425 px down (-1,068 to 1,357); window 5,600 by 3,150 at a device scale of 1/7.
- NOT RUN on a page (see 2). Not measured: whether the browser reports a move in the page's pixels at a device
  scale under 1. If it does not, the page parts from node at the first look and the run says so at once.
- node --check tests/walk/person-page.mjs RC 0.

## 2. The build stopped: free MB under the floor
- COMMAND npm run build -- --mode working, at main 9828fd4f8 (detached), to have the page the harness drives.
- Free MB read every 2 s: 500 500 721 538 338. Before: 501. Least: 338. Floor: 350. The script stopped the build
  at 338 (RC 143). Nothing removed. Free now: 338 MB. Raw log: build-9828fd4f8-stopped.txt.
- Why, by reading vite.config.ts 186-212 and by the numbers: the build empties dist, copies public whole
  (502 MB, du), and only then packedModels() writes the models smaller. The build of ca04403f6 at 12:40 AM read
  562 561 686 399 436 525, end 562: the same dip of 163 MB, and back. So a build here needs 513 MB free before
  it (DERIVED: 350 + 163); there were 501. 61 MB went between the two builds (my logs, a 46 MB take written again
  by the replay on far's branch, fetched objects).
- What stands in dist now: public's copy only (688 files, 503 MB), no index.html: no page of mine can be driven
  until a build ends. A build that ends gives back the 163 MB (free about 501 again, DERIVED).
- Nothing else wrote in those minutes (find by change time over /: dist 502 MB, out 46 MB, .git 2 MB); no
  deleted file is held open by any process.

## 3. What I can do on the lead's word (none taken)
- a. Let this one build dip to about 338 MB for the seconds of the copy; it ends near 501.
- b. Or name one removal: out/work/walk/whole.inputs.take.json, 46 MB, written by my replay at 3:32 AM and made
  again by the same command; with it gone the dip is to about 384 (DERIVED).
- Until then: no page run of mine (the harness's one run, the run to the gate).
