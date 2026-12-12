# The feet's foam on the near sheet (n4333, points 3 and 4)

Dec 11, 2026, Mountain Time. Builder of the room waters. No score here; no fault closed.

- Branch `agent/roomwater-feet-foam`, from main `4bf39c647f5815db5612a60b2ce1fa23158aad66`, no merge, no rebase.
- Head `1ed938643139c517fd2dab34a998ec290d73cb4c`. Two commits:
  - `86e6ce0c3f1e6c95f3a8a2977027a4cae94c3af0`: the case, by addition (red on main's numbers).
  - `1ed938643139c517fd2dab34a998ec290d73cb4c`: `water.risen.foamFootM` 1.6 to 0.15 and its note (green).
- Files changed against main: `config/look.json` (2 lines: the number and its note, both in `water.risen`, my
  granted key), `tests/world/risen-water.test.ts` (70 lines added, none changed, none taken out: one import
  line, one case with its comment).
- No kit sentence is bent. No case that stood proves anything else than it did.

## What was wrong (MEASURED)

At the state of the view escape.test (preset `escape`, tick 900) the hall's water is risen water at y 0.1972 and
has two feet (src/world/pool.ts, feetOf): left (-0.577, -18.298), half 0.752 m; right (0.577, -18.056), half
0.506 m. The flood runs to +z; the camera of the view stands at (0.075, 0.275, -15.086) and looks to -z: it
stands 3 m down the run of both feet. Before batch 145 the falls left the lips at 1.6 m/s and came down at
x about -1.55 and +1.55; since batch 145 (my torrents' numbers, 2.95 m/s) they come down at x -0.58 and +0.58,
in the camera's lane. The sheet's line of a foot's foam is

    float far = length(vec2(down > 0.0 ? down / uFoam.z : down, dot(off, across)));
    more = max(more, uFoamFoot.y * (1.0 - smoothstep(foot.z, foot.z + 1.0 / uFoamFoot.x, far)));

so a foot adds the whole of foamFoot01 within its half, and fades out over foamFootM past it; down the run
every length is foamStretch times as long. With foamFootM 1.6 and foamStretch 4 the left foot's foam reached
(0.752 + 1.6) x 4 = 9.4 m down the run and 2.35 m to each side: the whole sheet the view sees.

What the view sees of the sheet (the layout's camera, 58.84 degrees high, 16:9), by code: the sheet's far edge
stands at 0.72 of the picture's height; the feet at 0.75; the row at 0.80 is the sheet 1 m before the camera
(z -16.1, x -0.9 to 1.0); the rows from 0.85 down are the half metre before it (z -15.7 to -15.4, x -0.5 to 0.6).

The cover the feet add, by the sheet's lines, at shares of the picture (rows: down the picture; columns: 0.02,
0.1, 0.2 ... 0.9, 0.98 across):

    main (foamFoot01 0.6, foamFootM 1.6, foamStretch 4)
    v 0.75: 0.01 0.18 0.49 0.60 0.60 0.60 0.60 0.60 0.40 0.10 0.00
    v 0.8:  0.60 0.60 0.60 0.60 0.60 0.60 0.59 0.60 0.60 0.60 0.59
    v 0.85: 0.60 0.60 0.60 0.60 0.60 0.58 0.57 0.58 0.59 0.60 0.60
    v 0.9:  0.60 0.60 0.60 0.59 0.59 0.58 0.56 0.57 0.58 0.58 0.59
    v 0.95: 0.60 0.60 0.59 0.59 0.58 0.57 0.56 0.56 0.57 0.57 0.58
    v 0.98: 0.60 0.59 0.59 0.59 0.58 0.57 0.56 0.55 0.56 0.57 0.57

    the mend (0.6, 0.15, 4)
    v 0.75: 0.00 0.00 0.00 0.60 0.60 0.60 0.60 0.52 0.00 0.00 0.00
    v 0.8:  0.60 0.60 0.60 0.60 0.60 0.30 0.18 0.60 0.60 0.55 0.12
    v 0.85: 0.60 0.60 0.60 0.58 0.27 0.00 0.00 0.00 0.11 0.24 0.27
    v 0.9:  0.60 0.59 0.47 0.22 0.01 0.00 0.00 0.00 0.00 0.00 0.02
    v 0.95: 0.49 0.37 0.18 0.03 0.00 0.00 0.00 0.00 0.00 0.00 0.00
    v 0.98: 0.35 0.23 0.08 0.00 0.00 0.00 0.00 0.00 0.00 0.00 0.00

With foamCover01 0.22 beside it, main's sheet was covered 0.78 to 0.82 everywhere the view sees it.

## Before and after, by code

| | main 4bf39c647 | the mend 1ed938643 |
|---|---|---|
| near sheet (the half metre before the camera, 81 places): mean cover | 0.803 | 0.346 |
| the same: least the feet add | 0.553 | 0.000 |
| cover at each foot's middle | 0.82 | 0.82 |
| still escape.test, box 0.3 to 0.7 across, 0.85 to 0.98 down: luma mean, spread | 78.3, 1.7 | 83.7, 20.1 |
| the same box: mean R G B | 97, 76, 48 | 109, 80, 44 |
| still, the whole sheet (0 to 1 across, 0.76 to 1 down): luma mean, spread | 82.0, 16.8 | 84.6, 23.6 |
| still's sha256 | 53a337763857a37970ed3a0c2e6a0ff03b19ab2fe19a24015c6f4804e7885f6d | 0fb9e16083eec0823e45ca87b3160accfb3c756e3fd63a4b86a21214adad8d39 |

The spread asked for was 11.6 or over (main 2e155f0f8, before batch 145): it is 20.1. Main's still has the sum
it had on main 03d3dd398.

## The case (tests/world/risen-water.test.ts, added last in "the feet of falling water on a room's water")

Title: "keep their foam round themselves and leave the near sheet of the view escape.test its own tones: at the
view's state each foot has more foam than water at its middle; the sheet in the half metre before the camera is
more water than foam, and somewhere on it the feet add next to nothing, so that the near sheet is not one even
tone".

It holds ten lines of the sheet's fragment shader word for word (the room's sides, the feet, the cover), makes
the same sum from the look's numbers at the view's state with the feet feetOf gives and the camera the build
gives the view (src/build/view-cameras.ts), and asks: at each foot's middle the cover is foamCover01 +
foamFoot01 and over a half; over 81 places of the half metre before the camera (0.25 to 0.75 m ahead, a quarter
of a metre to each side) the mean cover is under a half and the least the feet add is under a tenth of
foamFoot01. What it does not prove: it reads no pixel; the tone of the still is measured beside it (above).

Red once, on main's numbers, at 86e6ce0c3 (feet-red-main.txt, whole, beside this file):

    AssertionError: expected 0.8028433780580214 to be less than 0.5
     ❯ tests/world/risen-water.test.ts:366:71

Green at 1ed938643 (feet-green.txt: the file and tests/world/look.test.ts, 19 of 19).

## The list at 1ed938643

`NO_COLOR=1 npx vitest run src/scenes/escape tests/scenes tests/world src/world src/core/draw.test.ts
src/core/particles.test.ts --reporter=default`: 74 of 74 files, 677 of 677 cases (676 before, and the new one),
205 s, exit 0. `npx tsc --noEmit -p .`: exit 0. `npm run parts -- --check`: exit 0, "parts: 2 stand-in, 344
built, 0 fallback, 2 ended; 0 unit(s) wait for their folder. The register on disk reads as the lists give it."
(no merge was made, so `npm run parts` was not run.) tests/core was not run; the gate was not run.

## The stills, and the measured run's dist

The two stills were drawn in my first clone (`/home/user/workspace/Swamp-Temple-Expedition`), detached at each
head with a clean tree, its own `dist` built in place (`npm run build -- --mode working --emptyOutDir false`,
exit 0 twice), so that the `dist` of `escape-record`, the measured run's, was not written: it holds one file of
the page's world and 342 MB by `du -sm`, as at the run's end. The first clone is back at 9ebc9653a, clean; its
`dist/assets` now holds three files of the page's world (nothing was moved out).

    npm run still -- --scene world --view escape.test --tier preview --width 1280 --height 720 --out <png>

- main: `Swamp-Temple-Expedition/out/work/feet/main/escape.test.png`, 11:19:03 PM.
- the mend: `Swamp-Temple-Expedition/out/work/feet/mend/escape.test.png`, 11:21:48 PM.
- the pair as n4345 asks it, two small plain pictures beside this file, nothing drawn on them, each half 640 by
  360 (the stills scaled by ffmpeg, set side by side); sizes read by code (PIL):
  - `feet-foam/escape.test-before-main-4bf39c647-beside-after-1ed938643.png`: 1280 by 360, 414,204 bytes, sha256
    begins 94cc95a38443daaf. Left: main 4bf39c647. Right: the mend 1ed938643.
  - `feet-foam/escape.test-after-1ed938643-beside-S13.png`: 1280 by 360, 771,800 bytes, sha256 begins
    7eb1c375d3c46f73. Left: the mend 1ed938643. Right: S13 (references/approved, the key's file).

Free space: 3,035 MB before the draws, 3,019 MB after.

## What the two numbers do not reach (for the sheet's branch; nothing done)

The whole of foamFoot01 lies within a foot's half, and down the run that half is foamStretch times as long: the
left foot's full foam trails 0.752 x 4 = 3.0 m, the right's 2.0 m, whatever foamFootM is. The camera stands 3.2 m
and 3.0 m down the run of them, so the tips of both trails lie just before it: in the mend's still the left
trail runs to the picture's lower left corner. The foot's half is the half of the source's longer side
(feetOf), and the falls' lips lie along the run.

RECKONED by the same sum, mean cover of the near sheet: foamStretch 3 with foamFootM 0.3: 0.244; foamStretch 2:
0.220 (the feet add nothing there); foamStretch 6 (my trial on agent/roomwater-flood-water) with foamFootM 0.15:
0.743, with 0.3: 0.796. So on the sheet's branch foamStretch goes back to 4 or under before it is handed in.
foamStretch also draws out every patch of the sheet's own foam; it is in my key but was not named in n4333.
