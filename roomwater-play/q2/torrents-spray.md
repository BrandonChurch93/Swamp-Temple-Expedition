# Room waters, Dec 11: the torrents' water that flies, second numbers (notes n4282 point 3a, n4288)

Words: MEASURED (by code, here), STATED (another's word), RECKONED (worked out, not tried), UNKNOWN.
The builder scores nothing and closes no fault. The torrents' row stays a stand-in.

## The head

`agent/roomwater-torrents-spray` e697b4cf7153df68f0acd2213c6d218239477526, pushed; from main
2e155f0f80c0b3861084a20cb2ad3e1e62cbb4a6 (batch 140 and later), two commits (e8ec4e1b2, e697b4cf7).
One file: config/showcase.json, one line, the key `units.escape.build.torrents` (granted by n4127). Numbers and
the notes that say what they do. No source file, no test file touched. No kit sentence bent; no test proves
other than it did.

| number | before | after |
|---|---|---|
| fall.speedMps | 1.6 | 2.95 |
| fall.scatterMps | 0.25 | 0.1 |
| fall.perSecond x lifeS | 480 x 0.8 (384 in the air) | 600 x 0.8 (480) |
| fall.sizeM | 0.08 | 0.03 |
| spray.upMps | 2 (rises 0.2 m) | 3.6 (rises 0.66 m) |
| spray.scatterMps | 0.7 | 0.1 |
| spray.perSecond x lifeS | 256 x 0.5 (128) | 760 x 0.6 (456) |
| spray.sizeM | 0.05 | 0.025 |
| spray.halfWidthM | 0.25 | 0.2 |
| in the air, four sources | 1,024 of 2,048 | 1,872 of 2,048 |

## Why these numbers

MEASURED on the made file of the torrents (far's bake,
public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb): its water arches from each wall
(|x| 2.7) to a foot at |x| 0.45 on the floor; its inner face stands at |x| 1.84 at y 2.75, 1.14 at y 2.0, 0.6 at
y 1.0. At 1.6 m/s my fall came down at |x| 1.55, under the arch, where the hall's camera sees it only past the
arch's near edge (the white squares beside each wall in the before still). At 2.95 m/s it comes down at
|x| 0.50 on the bare floor and 0.58 on the sheet at tick 900, beside the foot, in the open middle of the hall.

What stops it going further in: src/scenes/escape/torrents.test.ts, "flies inside the hall at every state",
holds every particle at least half the walker's body (0.2 m) from his way out (x 0). MEASURED: at fall speed 3.1
that case went red (a spray particle 0.167 to 0.199 m from the way, on the hall's bare floor at escape.altar);
at 2.95 it is green. The free strip for the spray is so |x| 0.2 to 0.45, a quarter of a metre a side.

## Measured before and after (by code)

- `escape.test`, tick 900, 1280 by 720, clean tree both times (the stills' records say commit and changed false):
  before at main 2e155f0f8 sha256 26123de6a04450fc…47d5c; after at e697b4cf7 sha256 4901c663bbc7b10a…fb4e0.
  235,891 pixels differ. Pixels with every channel 200 or more: 1,454 before, 1,704 after.
- `escape.walker`: before 15d056e29ebcfeb6… (the same bytes as at c76e85993), after 79ba15913647d719…;
  74,997 pixels differ; pixels with every channel 200 or more: 109 and 109 (the spray is drawn cream there, not white).
- The sheet changes too, with no line of the sheet changed: the foam and rings of the flood sheet stand round the
  places where water that flies comes down (src/world/pool.ts, feetOf), and those places moved from |x| 1.55 to 0.58.
- Tests: `npx vitest run src/scenes/escape tests/scenes tests/world src/world src/core/draw.test.ts
  src/core/particles.test.ts`: first run 73 of 74 files, 675 of 676 tests; the red was
  src/scenes/escape/site-config.test.ts, "is in the site as it is built, and a copy of that site's config without
  the key is caught": "dist/assets holds one file of the page's world: … expected 2 to be 1". Of my work folder,
  not of the code: my in-place builds had left the world files of main 2e155f0f8 and of e8ec4e1b2 beside this
  head's. Moved (not removed) to out/work/q1/stale-chunks/main-2e155f0f8/ and …/spray-e8ec4e1b2/ (and main
  1b125ef1c's earlier to …/main-1b125ef1c/); rerun of the file: 4 of 4. The same set at e8ec4e1b2 before any
  stale file stood there: 74 of 74 files, 676 of 676. `npx tsc --noEmit -p .`: 0 both times.
  src/scenes/escape/torrents.test.ts alone at e697b4cf7: 8 of 8.

## What the still shows, and what my numbers cannot do (no score)

After: small squares strewn down the inner face of each arch, and a cloud of small pale squares about 0.6 m
high at each foot. Before: a few large white squares beside each wall and nothing at the feet.
Still there: the arches themselves are the made file, tan ribbons that do not move as water; every particle is
one flat square of one tone (the engine's drawer, src/core/standins.ts; the look's line, src/world/flying.ts).
Water that falls and breaks in the body of the torrent needs far's new take of the made file, or the engine's
new kind of particle, or a ruling that lets a source stand nearer the way out or lets there be more than four
sources (both are lines of torrents.test.ts; not touched).

## The floor at the middle in the walker's still (n4288)

MEASURED on `escape.walker` at tick 900, the box 40 to 60 percent across and 70 to 85 percent down:
before batch 140 (main 0dae9b1ae) mean colour 91, 86, 77 (grey paving: the water was drawn clear);
at main 2e155f0f8 (batch 140 in) 152, 135, 112 (a brown sheet with pale streaks); the sheet's top is y 0.197 over
a floor at y 0 at that tick in both. The joints of the paving still show through the sheet there, and the
nearest strip at the bottom of the frame is darker. So it no longer draws as bare stone; whether it reads as
wet is the deputy's look.

## Stills (in my work folder, not in the repo)

escape-record/out/work/q2/handin/escape.test-before-main-2e155f0f8.png
escape-record/out/work/q2/handin/escape.test-after-spray-e697b4cf7.png
escape-record/out/work/q2/before2/escape.walker.png, …/after/escape.walker.png

## Third numbers, on the deputy's note n4297 (the particles read as white squares)

Head `agent/roomwater-torrents-spray` 5bb09fc38ccec7b037914d1221db025758f262f1, pushed (one more commit on
e697b4cf7; the same one line of config/showcase.json; no test line touched).

| number | at e697b4cf7 | at 5bb09fc38 |
|---|---|---|
| fall.perSecond x lifeS | 600 x 0.8 (480) | 640 x 0.8 (512, all a source may have) |
| fall.sizeM | 0.03 | 0.015 |
| spray.perSecond x lifeS | 760 x 0.6 (456) | 850 x 0.6 (510) |
| spray.sizeM | 0.025 | 0.012 |
| in the air, four sources | 1,872 of 2,048 | 2,044 of 2,048 |

MEASURED: `escape.test`, tick 900, 1280 by 720, clean tree, drawn at 5bb09fc38: sha256
7a3b0f5b6d893a2a056be77b8ea335b86f9dbfbfc8c29aa8ca969e8bef082e30
(escape-record/out/work/q2/handin/escape.test-after-spray-5bb09fc38.png); 221,919 pixels differ from the before
at main 2e155f0f8; pixels with every channel 200 or more: 1,454 before, 1,704 at e697b4cf7, 1,701 at 5bb09fc38.
RECKONED: a spray particle 3 m from the eye is 2.6 px across at 1280 wide and 1.3 px at 640 (it was 5.3 and
2.7). Tests at 5bb09fc38: the same set, 74 of 74 files, 676 of 676; tsc 0; dist held one world file.

What I see, no score: at 640 wide the spray is a fine pale mist at each foot and no square can be told; at
full size each particle is still a small hard square of 3 to 4 px, and the cloud is thinner than at e697b4cf7.

What no number of my key reaches (the key has speeds, scatter, counts, life, size and the two names of surface):
- the shape of a particle: one flat square turned to the eyes, the engine's drawer (src/core/standins.ts);
  the most in the air, 512 a source and 2,048 a list (src/core/draw.ts): the engine's.
- its softness, its tone and how see-through it is: the look's line for what flies (src/world/flying.ts: one
  plain opaque lit tone a name; `FOAM` is white 1, 1, 1 and needs no row; the fall's pale tan is the look's row
  `torrent-water` of config/look.json times its secondTint): look's.
- the spray could wear the fall's tan by its name of surface, which is in my key, but
  src/scenes/escape/torrents.test.ts ("wears two names of surface the look answers for") holds the spray's name
  to `FOAM`: a change of what a test proves, so the lead's to rule. Not done.
