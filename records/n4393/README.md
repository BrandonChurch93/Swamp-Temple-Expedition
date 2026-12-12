# The close pair for the idol's roots, take 71 (notes n4393 and n4397)

Written by far (the agent scenes_far_builder), Dec 12, 2026. Labels: MEASURED = read by code or from a tool's
print in this record; STATED = taken from a note or a file's own words; UNKNOWN = not read.

A trial for a reviewer's look. Nothing here is scored by me; nothing is called approved or finished.

## What was asked

The lead's ruling on ASK 65 (n4393, word for word): "yes, on one condition. Before take 71 lands, one reviewer you
have reads one pair from the close camera, unmarked, beside its picture. If the roots read no lower there than on
main, 0.5 stands and my Dec 8 number is withdrawn for these roots. If lower, bring me both pairs."

## Which view and tick

STATED (the deputy's note n3234 of Dec 8, 6:13 PM, and the perform builder's saved mail of 6:21 PM that day): the
close camera of Dec 8 is the perform builder's scratch profile camera.

- view `heart.idol` (a scratch entry; it stands in no commit), unit heart, preset `heart`, tick 0
- place [-0.6153, 0.2761, -46.9], look-at [-0.1, 0.245, -46.88], lens 40 degrees (the layout's camera of S12b gives
  the lens; the scratch line gives the place and the look-at)
- film tier, 16 samples, 1280 by 720

MEASURED (each still's own record, `close-main.json` and `close-t71.json` beside the stills): drawn/camera p
[-0.6153, 0.2761, -46.9], lookAt [-0.1, 0.245, -46.88], vfovDeg 40; state preset heart, tick 0; tier film.

## How it was drawn (the deputy's word n4397, point 1)

In the scratch tree `out/work/wt-far2` alone, never committed, never pushed: the perform builder's two lines,
unchanged, laid by `lay-cam.py` (it reads them from his saved mail): one view entry in `config/showcase.json`, one
line in `src/build/view-cameras.ts` that takes the place and the look-at from the build's environment
(`SCRATCH_CAM`). The patch as laid is kept: `scratch-main.patch` and `scratch-t71.patch` (MEASURED: the two are
the same bytes). After each draw the patch was taken out by its reverse (`git apply -R`).

`gates/scratch-idol70.sh` was not run.

| | main as it stood | take 71 |
|---|---|---|
| head | 1dff1468c3ff0fdc7e7c3bcdbecab2e05b65cac9 (origin/main at the fetch before the draw) | 8259553b126fbd1e66957e28396df9e4f7940f81 (agent/scenes-far-heart-idol) |
| build | 1:15:59 to 1:16:36 AM MT, rc 0 (`build-main.log`) | 1:22:31 to 1:23:13 AM MT, rc 0 (`build-t71.log`) |
| still | 1:16:40 to 1:22:17 AM MT, rc 0, 323.02 s to draw (`close-main.log`) | 1:23:14 to 1:28:52 AM MT, rc 0, 323.82 s to draw (`close-t71.log`) |
| still's file | `out/work/wt-far2/out/work/n4393/close-main.png`, 1,526,420 B | `out/work/wt-far2/out/work/n4393/close-t71.png`, 1,220,850 B |
| still's sha256 | 0d7310289e10a892078ed1b318b665f687a3b7638493bb108d69e338fe532d14 | 7bf2389c384dba100cea6c37161c385c8b9dde0ae337c1a448da5cbde51be367 |

Same view, same tick, same tier, same size. The stills themselves are not on this branch (they lie where the table
says).

MEASURED, no branch changed: after each half `git status --short` of the scratch tree printed `?? node_modules`
alone (the symlink that is not to be touched); the remote head of agent/scenes-far-heart-idol read after the draws
is 8259553b126fbd1e66957e28396df9e4f7940f81, as before. The scratch tree stands detached on 8259553b1, clean. The
`dist` that stands there is the scratch build of 8259553b1 and carries the scratch view: a build anew comes before
any other draw.

## What differs between the two trees besides the roots

MEASURED (`git diff --name-only 8259553b1 1dff1468c`, the files not of the heart): `ASSETS.md`, `config/look.json`,
`kit/PROGRESS.md`, `parts/PARTS.json`. In `config/look.json` the lines that differ are the flood's silt (siltColour,
siltSoft01, sightOverM): the water of the escape, not the heart's light or air. 8259553b1 carries main 8f8401fca;
the main drawn stands later.

Told plainly: main moved again while the second still was drawn. A fetch at 1:29 AM MT read origin/main
7913246f1db215b079e4a1b4225a0048c141bd84. MEASURED (`git diff --name-only 1dff1468c origin/main -- src/scenes/heart
public/models/heart config world`): two files, both under config: `config/look.json` (the escape's foamStretch and a
row for the flooded room's wall stone) and `config/showcase.json` (the note of the torrents). No file of the heart.
The main half was not drawn again.

## The two pictures (n4393 point 2)

Plain, unmarked: nothing is drawn on either half of either picture. Each 1280 by 360 (MEASURED by code).

- `idol-close-main-S12.jpg`: main beside S12. 115,682 B, sha256
  0facd973a13241074b65114f42c7f0243190222bdaf925a8de84cea8fcfa8ec1
- `idol-close-t71-S12.jpg`: take 71 beside S12. 107,858 B, sha256
  7f9901f8e213e06ba2c91c65146558d346fd9628df010814d2344001167551b0

Left half: the still, made smaller from 1280 by 720 to 640 by 360 (`pair-close.py`).

Right half: S12, `references/approved/Swamp Temple Expedition - SR3 12 Heart Fix - 2720x1530.png` (MEASURED: the
same bytes as the layout's picture of the camera of "12 The heart"), cut to the region the close camera sees and
shown at 640 by 360.

### The crop of S12, in numbers (`s12-crop.py`, `s12-crop.json`)

- MEASURED: the close camera stands 0.5166 m from its look-at point; its frame there is 0.3761 m high and
  0.6686 m wide.
- MEASURED: from S12's camera (p [-0.301, 0.225, -39.8], look-at [-0.175, 0.179, -44.798], lens 34.62 degrees) the
  look-at point lies 7.082 m deep, at 346.58 px to the metre, and falls at px (1367.8, 735.5) of 2720 by 1530. A
  frame as high as the close camera's is 130 px high and 231 px wide there.
- By the layout alone the crop is left 1252, top 670, right 1483, bottom 800.
- THE CROP USED: left 1200, top 738, right 1431, bottom 868 (231 by 130 px), the crop above moved whole by -52 px
  across and +68 px down. Told plainly: this shift was placed BY EYE on the unmarked picture, not by code. Why: the
  layout's camera of S12 is a fit (STATED in the layout: mean 55 px, worst 100 px), and by the layout alone the
  crop cut the picture's figure at the knees (`out/work/n4393/first-trial-crop-by-layout-alone.jpg`, not on this
  branch). Two tries to find the figure by colour in code did not hold and were dropped.
- Told plainly: the note asks for "a plain crop and downscale". The same region of S12 is 231 px wide, so it is
  shown ENLARGED 2.771 times (Lanczos), not made smaller. S12 was drawn from 7 m away; the close camera stands
  half a metre from the idol. The crop is plain; nothing else is done to it.
- The two views do not look the same way: S12 looks at the idol from the front (down the hall), the close camera
  from the idol's side (from x -0.615 toward +x). The crop holds the same place at the same size, not the same
  side.

## What I see (said plainly; no score)

Both pictures opened once, unmarked. Main: flat grey strips and a hank of orange hair roots hang before the figure.
Take 71: one thick root lies across the figure's knees and runs down to the lower right, dark with pale ridges;
a few thin hair roots hang behind; the wall beyond is open to the eye. Whether the roots read lower or no lower
than on main is the reviewer's to say.

## The disks (rule 10)

`figures.log` holds the figures written before each step. MEASURED: work disk 830 MB before the first build, 829
after the first still, 827 before the second build, 826 after the second still, 825 after the pictures, 818 after
the fetch of main at 1:29 AM MT (told plainly: the fetch was counted as "a few MB" and took 7). Lowest reached:
818 MB (floor 500). Memory disk 3,161 MB throughout (floor 2,000); nothing was written there. Nothing was removed
or moved on either disk, but for the build's own making of `dist` anew in its place.

## Files of this record

`README.md`, `idol-close-main-S12.jpg`, `idol-close-t71-S12.jpg`, `s12-crop.py`, `s12-crop.json`, `pair-close.py`,
`lay-cam.py`, `scratch-main.patch`, `scratch-t71.patch`, `figures.log`, `build-main.log`, `close-main.log`,
`build-t71.log`, `close-t71.log`.
