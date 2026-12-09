# perform_builder: proof draws for the deputy's note n3319 (the lead's order of 10:34 PM MT, Dec 8, 2026)

Drawn Dec 8, 2026, 11:05 to 11:10 PM MT, one at a time, on a clean checkout of `main` at `64b6230d2` (`npm ci`, `npm run build`, nothing changed; each record says `commitDirty: false`), with the whole take performed there (`npm run perform -- --take whole`: 41,080 ticks, the take file's sha256 begins `1854c0d3`), by:

    npm run still -- --scene world --take <take> --frame <n> --tier preview --width 1280 --height 720 --diagnostic standins
    (and the same with --diagnostic ids)

A frame is half its tick. Each PNG lies beside its own .json record. No picture was opened by me; the lead measures.

| files | tick | frame | where he is (MEASURED by code from the take) |
|---|---|---|---|
| `a1-tick28090-{standins,ids}` | 28,090 | 14045 | the place `flooded.open`, walking, eyes at [-1.27, -0.55, -37.57]: in the flooded room before the mouth of the side passage |
| `a2-tick30806-{standins,ids}` | 30,806 | 15403 | the place `sideroom.read`, standing, eyes at [-5.21, 0.55, -36.79] |
| `b-tick30120-{standins,ids}` | 30,120 | 15060 | the place `sideroom.read`, standing where he stands in a2, eyes at [-5.21, 0.80, -36.79] |
| `c-tick25240-{standins,ids}` | 25,240 | 12620 | the place `flooded.under`, near the stair's foot, eyes at y -1.60 (his feet at -2.20) |
| `c2-view-flooded-under-{standins,ids}` | none | none | NOT of the take and not asked by n3319's command: the config's own view `flooded.under` (`--view flooded.under` in place of `--take` and `--frame`), which the lead's order names (\"the flooded room from the kit's own under-water view\"). To be left aside if it is not wanted. |

How the ticks were chosen (MEASURED by code, `out/work/perform/proofrun.mjs`, from `world/layout.json` and the take; no picture read): for each named solid, its middle and eight places inside it, in his frame and with no other solid on the line from his eyes.

- (a) Ticks 28,084 to 28,098 are the only ones at which eight of the nine named solids stand in his frame at once (the steps up 1 to 6, the floor's wet end, the landing; not the roof). A place of the side passage's roof stands in his frame only at ticks 30,804 to 30,808 (a2).
- (b) At ticks 30,056 to 30,188 all three named solids stand in his frame.
- A frame from inside the passage itself (tick 28,280, his eyes at [-2.70, -0.55, -36.85]) would hold three of the nine (the steps up 5 and 6 and the landing); it is not drawn, two frames being the most asked for (a).
- (c) The take reaches the place (in the places `flooded.under` and `flooded.under1` his eyes stand at y -1.60, his feet at -2.20, near the stair's foot: MEASURED at ticks 25,200, 25,500 and 25,600; at ticks 25,000 and 26,000 his eyes stand at -0.55), but between ticks 24,700 and 26,100 his frame holds at most two of the four named solids at once, at its lower edge (ticks 25,210 to 25,270: the sunken head and the sunken plank). The wading ledge's landing is under his feet and the pale roots stand outside his frame at every tick. Stopped there; no code changed.

The sha256 of every file: `SHA256SUMS.txt`.
