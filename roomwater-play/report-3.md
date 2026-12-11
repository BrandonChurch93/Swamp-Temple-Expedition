# Room waters, to play: the two waters on the built site, by desktop inputs

By the room waters' builder, for the deputy (note n3803). 6:31 PM MT, Dec 10, 2026.
MEASURED = I ran it and read the result. STATED = told to me. UNKNOWN = neither.
No screenshot taken, no picture opened, nothing recorded as film, nothing judged by eye. The rows stay stand-ins.

## Result

Both hold on the page (MEASURED): a person wades in, crosses and comes out of both waters by keys and mouse alone,
and the state says wet and dry where the node cases say so. RC 0 for both runs.

## The run

- My own machine. Free disk 11,720 MB before the build (need 354 + 600), 11,148 MB after (page/disk.txt).
- The site: `npx vite build` at main 51821475743fb097ff3cfe7f7a0f3ada679c54a7 (main's head at 6:02 PM MT), RC 0, 697 files,
  340 MB (page/build.txt), served by tools/lib/serve.mjs on 127.0.0.1.
- The browser: the workspace's Chromium headless shell, Playwright build 1255, version 159.0.8154.6, through
  tools/lib/browser.mjs. WebGL2 in software (SwiftShader). Page 160 by 90 pixels, mode live, 4 to 6 ticks a second.
- The driver: page/drive.mjs. One page at a time. One click on the canvas (the page then holds the mouse: MEASURED,
  true); after it only W held, the mouse moved to turn, C held for the head. The state is read by
  window.showcase.state() and held, sample by sample, against the two waters of world/layout.json.
- What is held at each sample: under a layout water's level the state's waterYM is that level and depthM is the level
  less the feet; elsewhere waterYM is null; the gait is "wade" in water and never in the dry; between two samples
  waded at 0.2 m or deeper he is never faster than walk.wadeSpeedMps; no set-back; no fault named by the page;
  no page error.

## Run 1: preset flooded (page/page-flooded.txt, RC 0; samples in page-flooded.samples.jsonl)

12 legs of 12 arrived, 1,796 ticks, 422 states read: 374 wet, 40 dry, 8 on the level or the reach's edge. 0 faults.

- Out: from the foot of the stair (waist-deep) up the stair into the dry (feet y -0.6, waterYM null).
- In: down again to the foot: waterYM -1.2, depth 1.0 m.
- Head: C held: the table goes flooded.foot, flooded.under; C let go: back to flooded.foot. Lowest head y -1.6.
- Cross: along the right ledge, the back wall, before the far door, on to the doorway in the left wall: depth 1.0 m
  all the way.
- Through the doorway into the side passage, up its six steps, into the dry cell (waterYM null). The table goes to
  sideroom.cellFoot on the steps.
- Wading: 1,320 ticks, 15.37 m, mean 0.699 m/s, fastest 0.700 m/s (walk.wadeSpeedMps 0.7).

## Run 2: preset sideroom (page/page-sideroom.txt, RC 0; samples in page-sideroom.samples.jsonl)

7 legs of 7 arrived, 733 ticks, 172 states read: 113 wet, 59 dry. 0 faults.

- Dry in the cell; down the six steps into the passage's water (waterYM -1.2, depth 1.0 m); through the doorway into
  the flooded room (the table goes sideroom.cell, flooded.open); back; up the steps into the dry cell (the table is
  sideroom.cell again).
- Wading: 400 ticks, 4.67 m, mean 0.700 m/s, fastest 0.700 m/s.

## What went wrong on the way, and what I did

- The first flooded run ended RC 1 (page/page-flooded-first.txt, kept with its samples): 12 legs of 12 arrived and
  one fault, "tick 320: gait walk in water 0.200 m deep". The fault was my driver's rule, not the page: the walk's
  gait is of the tick's beginning (src/walk/state.ts; tests/scenes/room-water.ts holds it so), and in that tick he
  stepped down from the dry step into the water. I set the driver's rule to the node case's (held where the sample
  before was in water too) and ran both presets again with the one driver. The first side room run
  (page/page-sideroom-first.txt, RC 0) was under the stricter rule.
- In the second flooded run no sample fell on such a tick, so the changed rule was not exercised there.

## Limits of this proof

- The state was read about every fourth tick (the page makes up to four ticks for one drawn frame), not at every tick.
- Whether the sheets are drawn on the page was not read: I read the state only. That the sheets stand in the drawing
  list is held by the node cases, not by this run.
- The step cues (the sound) were not read on the page.
- One machine, a headless browser, software WebGL. The live address was not opened: UNKNOWN there.
- Main moved after the build to de22d8c8a1e4871e1f992533b6e39d346d5a25ac. Between 518214757 and it no file of
  src/scenes/flooded, src/scenes/sideroom, src/walk, src/capture, world/layout.json or my cases changed (MEASURED by
  git diff --name-only).

## On main's head de22d8c8a, after the page runs (MEASURED)

page/head-tsc.txt RC 0; page/head-parts.txt (node tools/parts.mjs --check) RC 0; page/head-cases.txt 12 passed, RC 0.
No code changed by me: nothing to hand in on agent/roomwater-play.
