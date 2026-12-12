# The heart's pool: the rim as a pair on the light as it stands on main (notes n4326 and n4330)

Report 105. Nothing of the heart's light, mist, rays or shade is touched; the rim's branch differs from main `03d3dd398` in
`src/scenes/heart/puddle.ts` (new), `src/scenes/heart/draw.ts`, `src/scenes/heart/heart.test.ts`,
`tests/scenes/hero-heart-water.test.ts` and `parts/PARTS.json`, as before. Nothing is marked built or complete; nothing landed.

## Heads

- With the rim: `agent/hero-heart-puddle`, head `70609f3cc21a781de26ec072af35257133386747`: main `03d3dd398` merged into `144745c35`,
  no rebase, no conflict. Main stood at `10d8d72e4` when I merged; I merged the one the deputy named.
- Without the rim: main `03d3dd398`.

## The trial (MEASURED; raw logs under `logs/`, each with WHO, HEAD, COMMAND, RC)

| Command, at `70609f3cc` in the mend worktree | Reads | RC |
| --- | --- | --- |
| `npm run parts` | `parts/PARTS.json` unchanged | 0 |
| `npm run parts -- --check` | "The register on disk reads as the lists give it." | 0 |
| `node_modules/.bin/tsc --noEmit -p tsconfig.json` | no line | 0 |
| the rim's trial: `tests/scenes/hero-heart-water.test.ts`, `src/scenes/heart/heart.test.ts` | GREEN: 2 files, 26 of 26 | 0 |
| the quick list whole (`tests/QUICK-SET.txt`) | GREEN: 317 files, 3,184 passed, 1 expected fail, 2 skipped | 0 |

`tests/core/page.test.mjs` goes beside this group, since `draw.ts` is loaded by the page: not run by me.

## The pair (preview tier, 1280 by 720, 4 samples, view `heart.test`, the camera of S12; both drawn the same way from one dist built in place)

| | with the rim | without the rim |
| --- | --- | --- |
| head | `70609f3cc` | `03d3dd398` |
| file here | `with-70609f3cc.heart.test.preview.png` | `without-03d3dd398.heart.test.preview.png` |
| size by code | 1280 by 720, 1,369,792 B | 1280 by 720, 1,369,256 B |
| sha256 | 720e6bcc23512a7961bae24dbff4e6249517b8f4126c63d9bdecca2d17a79b0c | c8990349c5b6a58957fa6cb9864c327129d9a9f2fb2dda5c8bca4aac283417ce |
| time to draw | 102.93 s | 101.67 s |
| the tool's line | "No stand-in piece is in the list the picture is drawn from: it names 318 built models of 314 parts and 11 built sheets of water of 11 parts." | the same, word for word |

At phone size, unmarked (no line, no mark, no text on any picture; each still made small whole to 640 by 360 and laid beside the
other with a plain gap of 12 px; S12 made small by the same call; `pair.py`):

| File here (on the work disk under `out/work/heart-waters/pair-n4326/`) | Size by code | Left, right |
| --- | --- | --- |
| `heart-test.without-beside-with.640.jpg` | 1292 by 360, 158,278 B | without, with |
| `heart-test.without-beside-S12.640.jpg` | 1292 by 360, 166,064 B | without, S12 |
| `heart-test.with-beside-S12.640.jpg` | 1292 by 360, 166,134 B | with, S12 |

## By measure (MEASURED; `measure.txt` whole)

- With against without, at the size drawn: 9,280 of 921,600 pixels differ at all, 366 by more than 8 of 255 in a channel, all inside
  x 383..1037, y 665..719. Outside that the two pictures are the same pixel for pixel.
- The pool at phone size (x 560..2240, y 1230..1530 in S12's own pixels), each against S12:

| | without | with | S12 |
| --- | --- | --- | --- |
| mean difference from S12 per channel, of 255 | 48.480 | 48.592 | |
| mean light | 50.68 | 50.69 | 87.86 |
| spread of light | 25.55 | 25.73 | 53.43 |
| mean colour | 53.6, 51.3, 35.5 | 53.6, 51.4, 35.6 | 102.8, 86.9, 53.9 |

- What is nearer S12 with the rim: the spread of light in the pool, by 0.18 of 255, and its mean light, by 0.01. Neither is a thing
  an eye can see. By the difference pixel for pixel nothing is nearer.
- Whether anything reads lower: counted in 144 parts of the phone-size picture (16 across, 9 down, in memory, nothing drawn), 136
  are the same, 0 are nearer S12 with the rim, and 8 stand further from it, all in the lowest row, by 0.016 to 0.674 of 255 (the
  largest in column 13 of 16). So by this measure the rim reads a hair lower in the pool's own row and nowhere else.
- The measure is a coarse one: the layout's camera fits S12 to about 55 px in the mean at whole size, so a pixel of the build does
  not lie on its own pixel of S12.

## What I saw, as a builder and not as a score

At phone size the two builds are one picture to my eye: lit slabs with dark seams and bare earth where the pool should be; no water
reads in either. S12 has a broad warm mirror of water there. The rim changes the pool's outline; it does not make the pool read as
water on the light as it stands on main.

## The disk (n4330)

- My slip: a build in the mend worktree made a second dist of 342 MB without a count before it: work disk 693 to 348 MB free.
- Moved on the deputy's yes, not removed: `hero-work/dist` to `/dev/shm/hero-kept/hero-work-dist-70609f3cc`, 703 files, their sums
  kept in `out/work/moved/hero-work-dist-70609f3cc.sums.txt` and read back true after the move.
- Memory disk free 2,503 MB before, 2,162 after. Work disk free 348 MB before, 690 after; 688 after both stills.
- Each build was counted before it began (690 and 688 MB free; 342 MB written over the dist that stood; free space the same after).
