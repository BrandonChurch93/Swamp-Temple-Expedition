# Two folders on the memory disk that could go, for the lead's ask

Engine builder, written 11:34 PM MT, Dec 11, by the deputy's note n4357. Nothing is removed and nothing is moved: a removal is
the lead's, and before any I read whole addendum 002 Part A rule 5 and addendum 004 rule 10. All figures
MEASURED on this machine just before writing, by du -m, find and cmp.

The memory disk (/dev/shm, 3,979 MB): 2,664 MB used, 1,316 MB free; the floor of rule 10 is 2,000 MB.
The work disk: 682 MB free. The two folders together are 1,359 MB; without them 2,675 MB would be free.

## 1. /dev/shm/light-dist, 338 MB

| One step down | MB |
|---|---|
| /dev/shm/light-dist/models | 336 |
| /dev/shm/light-dist/assets | 2 |
| /dev/shm/light-dist/index.html, THIRD-PARTY-NOTICES.txt | under 1 |

What it is: the light site of the tests (tests/core/light-page/vite.config.ts), built by me on Dec 10,
11:31 PM MT, from head a6f8ebe9c30b4b953d4f16a6334adc2944a0c61a (branch agent/core-fence-own), for a measure of
that night (raw: out/work/red-green/Z-fence-3-build.txt). The head is written in its built code
(assets/index-LsUMHAZF.js names it once). One command builds it again from any head. No link points at it and
no test or tool reads it: the page file builds its own light site under out/work/test-page.

## 2. /dev/shm/test-site, 1,021 MB

| One step down | MB |
|---|---|
| /dev/shm/test-site/dist | 342 |
| /dev/shm/test-site/working-dist | 342 |
| /dev/shm/test-site/decoder-dist | 339 |

What it is: the three sites that tests/core/site.test.mjs builds before its cases (out/work/test-site/dist,
working-dist and decoder-dist of the tree it runs in), built on Dec 11, 10:38 to 10:41 AM MT, from head
1e520a1aa0027765cf2e4086c77380ff374f1f12 in out/work/wt-play (raw: out/work/red-green/X-merge131-5-site.txt).
The head is written in the built code of dist and of working-dist (once each). The test builds all three again
each time it runs. No link points at the folder now: found by find over the repo's folder, seven folders deep.

## What is in them, and the counts that show nothing protected

| Count | light-dist | test-site |
|---|---|---|
| Files | 696 | 2,104 |
| Folders | 23 | 70 |
| Links of any kind (so none that leads out) | 0 | 0 |
| .git folders or files | 0 | 0 |
| Sound pieces (mp3, wav, ogg, flac, m4a, aac, opus) | 0 | 0 |
| Film clips (mp4, mov, webm, mkv, avi) | 0 | 0 |
| Blender files (blend, blend1) | 0 | 0 |
| Pictures (png; no jpg, jpeg, exr, webp) | 95 | 285 |
| Pictures outside models/ (a frame or a still would lie there) | 0 | 0 |
| By ending | 569 glb, 95 png, 24 json, 6 js, 1 txt, 1 html | 1,725 glb, 285 png, 72 json, 15 js, 3 txt, 3 html, 1 wasm |

The pictures are the models' own sheets, copied by the build from public/models/ (59 a site under
models/causeway, 16 under models/hands, and so on): no film frame, no still, no reference picture.

Every file against the repo's public/ folder (the tree of 6986114d8), by path and by cmp:

| Site | Files | Same bytes as public/ | Same path, other bytes | No such path in public/ |
|---|---|---|---|---|
| light-dist | 696 | 135 | 553 | 8: index.html, the notices, 6 files of built code |
| test-site/dist | 703 | 142 | 552 | 9: index.html, the notices, 7 files of built code |
| test-site/working-dist | 703 | 142 | 552 | 9: the same kinds |
| test-site/decoder-dist | 698 | 142 | 552 | 4: index.html, the notices, 1 file of built code, 1 wasm |

So every file is either a file of public/ under its own path or a file the build writes. The files of other
bytes are models; why their bytes differ from today's public/ (packed by the build, or changed in the repo since
those heads) is UNKNOWN: I did not look further. Attachments of mails: I put none there, and by the endings
above the folders hold only models, their sheets, json, built code and one wasm of the build.

## Staying on the memory disk

- /dev/shm/test-page, 682 MB: the two sites of tests/core/page.test.mjs (out/work/wt-play/out/work/test-page
  is a link to it). Made again by the page file; needed for every page run.
- /dev/shm/play-dist, 361 MB: out/work/wt-play/dist (a link to it).
- /dev/shm/prev06-moved, 261 MB: 435 PNG frames and 1 json of my part of preview 06 (the frames of range 5 and a
  walk), moved there from the work disk for room. They stay by the deputy's own words: n4199 (Dec 11, 1:24 PM MT),
  "The PNGs moved to the memory disk stay there until the same word", the word being "until I say the join
  stands"; and n4203 (1:46 PM MT), "Keep your mp4, your keep files and the moved PNGs where they are until I say
  the join stands. Nothing removed."

## Done (added 12:43 AM MT, Dec 12)

By the lead's word of Dec 11, 11:43 PM MT (ask 62, the deputy's note n4362: "go, on your terms and listing"),
after addendum 002 Part A rule 5 and addendum 004 rule 10 were read whole, with no test and no build running,
at 11:47 PM MT, Dec 11, one command each by its full path:

    rm -r --one-file-system /dev/shm/light-dist     (rc 0)
    rm -r --one-file-system /dev/shm/test-site      (rc 0)

MEASURED: files gone 2,800 (696 and 2,104). Memory disk free 1,316 MB before, 2,674 MB after. Work disk free
682 MB before, 682 MB after. Nothing else went: test-page (682 MB), play-dist (361 MB) and prev06-moved (261 MB,
its 436 files counted after) stand.
