# Hand-over notes for the Quest stage

This file is for whoever plans the version that runs on Quest headsets. The kit asks for it in `kit/09-QA-GAUNTLET.md`, line 126, `kit/08-BUILD-ORDER.md`, line 270, and `kit/03-METHOD.md`, lines 362 and 367: every measured number of this build with where it was measured, what is UNKNOWN on a real headset, and for each method of `kit/03-METHOD.md` what would have to change.

It was written on Dec 9, 2026, on `main` at `d59e1344`, while the build is still running. It is a hand-over paper kept as the build goes, not a closing report: a number here is the newest one found on `main` on that day, with its date and its commit beside it, and an older number may no longer hold for today's world.

How to read it:

- MEASURED: someone ran it and the line says where. STATED: a paper or a person says so. UNKNOWN: nobody has measured it.
- No number in this file comes from a headset. A run in the headset emulator is called an emulator run and nothing else (`kit/03-METHOD.md`, line 361).
- Every machine of the build draws in software, with no graphics card. A time taken here says how heavy a frame is, not how fast a headset would draw it.

## What is UNKNOWN until someone measures a real Quest

From `kit/03-METHOD.md`, line 365, and still UNKNOWN on Dec 9, 2026:

- frame rate;
- memory;
- load time;
- comfort;
- tracked hands and controllers;
- whether splats can be drawn there at all (splat scenery is off: `method.scenery` in `config/showcase.json` is `baseline`).

Brandon's own words from a headset (`kit/03-METHOD.md`, line 367): none is written in this file yet.

The page has a mode that measures the frame rate on the machine that opens it and ends in text that can be copied: `?mode=probe`, served by `npm run probe`. Nobody has been asked to run it in a headset (`kit/03-METHOD.md`, line 344).

## The numbers of this build

The targets the kit sets for the rough tier, the tier a headset would run, are in `config/showcase.json` under `budgets.rough`: 200,000 triangles, 100 draw calls, 256 MB of textures. Its own note calls them "STATED starting numbers for a Quest 3 browser, not measured; the Quest stage owns the real ones". They are recorded, not gated.

| What | Number | Where and when it was measured |
| --- | --- | --- |
| Triangles and draw calls of one frame, rough tier | 745,235 triangles in 225 draw calls (`spider.test`); 6,316,291 in 1,540 (`boardwalk.look`); 3,619,668 in 804 (`crossing.walker`) | MEASURED from the records of three stills, Dec 5, 2026, on batch 54 (`db9dd018`). They count every pass of a still at 1280 by 720, not the two-eye path of a headset (`src/core/REPORT.md`, "Where the time of a still goes") |
| Seconds for one still, rough tier (1 sample) | 16.2 s (`spider.test`), 31.7 s (`boardwalk.look`), 11.2 s (`flooded.under`) | MEASURED in software, 1280 by 720, Dec 5, 2026, batch 54 (the same section). The first sample carries the making of the shaders and the sending of the textures |
| Seconds for one still, preview tier (4 samples) | 53.2 s (`spider.test`), 72.8 s (`boardwalk.look`) | MEASURED, the same run. In `spider.test` three quarters of a sample are the room's shapes and one quarter its air; in `boardwalk.look` two thirds are the view and a little under a third the water's mirror |
| Seconds for one still, film tier (16 samples) | 100 to 640 s | STATED in the builders' reports, as that section gives it; the time grows with the samples |
| Seconds for one frame of the whole walk, rough tier, 960 by 540 | 6.1 to 10.3 s a frame over ticks 24,848 to 31,744 (the flooded room, the side room, the way to the heart) | MEASURED in software on 4 processors, Dec 9, 2026, on `main` at `23256994`, 862 frames. The record of this run is not on `main`; it lies on the branch `agent/core-state-report` |
| Frame rate on a graphics card or a headset | UNKNOWN | No machine of the build has a graphics card |
| Texture memory in the card, rough tier | UNKNOWN | No measure of it was found on `main`. One early estimate stands in `kit/PROGRESS.md`, Render budget, the line that begins "To weigh in Phase 2", for the bake of that day: the four baked light groups as 16-bit float would take about 839 MB at 32 texels a metre and about 336 MB at 16, each over `budgets.rough.textureMb` (ASSUMED there: 8 bytes a texel, no smaller copies) |
| What the page fetches before it says it is ready | 386 files, 158,964,755 bytes (151.6 MB): 312 models, 57 pictures, 6 scripts, 10 lists and the page | MEASURED Dec 5, 2026, batch 54, the page opened with no parameter from a local server (`src/core/REPORT.md`, "What the page fetches before it is ready"). Ready after 43.6 s there, drawn in software |
| The first still of a fresh page, rough tier, 320 by 180 | 15.3 s; a second still on the same page 2.9 s | MEASURED in software on a capture page of the built site (`src/core/REPORT.md`, "The time of tests/core/page.test.mjs, and what a page of the shipped site pays before its first still", written Dec 6, 2026): 43 shader programs made in 6.3 s, the first read of the picture 7.4 s, 1,040 draw calls. The files are not the cost: the page had them after 1.3 s |
| The size of the built site | 692 files, 350,404,194 bytes; the largest file 9,158,698 bytes | MEASURED by code on Dec 9, 2026, on a site built from `main` at `23256994` (the folder `dist/`). Beside `budgets.site`: 400 MB in all, 10 MB the largest file, 25 MB the first load |
| The first load as `npm run hostcheck` counts it | 3.2 MB | MEASURED Dec 5, 2026, batch 54: it counts the page, what its tags name and its scripts, not what the scripts then fetch (`src/core/REPORT.md`, the same section) |
| The whole walk as the performer plays it | 41,080 ticks at 60 ticks a second: 684.67 s | The count: `src/perform/REPORT.md`, "The hand that put the blade away goes straight on to the idol" (mend 7, Dec 8, 2026, at `1854c0d3`). The tick rate: `clock.tickHz` in `config/showcase.json` |

The world's clock is fixed: the state steps 60 times a second and nothing is decided outside a tick (`kit/05-ARCHITECTURE.md`, Determinism). In a headset the poses of head and hands are inputs of the tick, and the eyes follow the device at each frame it shows (`kit/PROGRESS.md`, Decisions made by the Builder, Dec 3, 2026, 5:14 AM MT).

## What is built today, by method

Some parts of the world are built and some are still stand-ins. This file holds no count of them: the register moves with the build, and a count written here would be an old one. The register is `parts/PARTS.json`, written by `npm run parts`:

- `counts` gives the rows by state: built, stand-in, fallback, ended.
- Each row names its part, its `state`, a `mark` where an addendum ended it, and under `method` the section of `kit/03-METHOD.md` that plans how its part is made. The rows of one method, counted by state, say what of that method is built on the day.

A stand-in is a plain shape that holds the place of a thing not built yet. An ended row is a part that an addendum ended. "Built" is the register's own word for a row that is no longer a stand-in. It says nothing of how the part looks.

## For each method, what would have to change

Each line "The kit" is the reading of `kit/03-METHOD.md`, not a measurement (its line 361). Each line "This build" says what stands on `main` today, without the counts of parts: those are in the register, by method.

1. The places (line 121). The kit: the kind of scenery a headset draws most cheaply, but not at this weight; fewer triangles, smaller maps, fewer scattered pieces; how far down is UNKNOWN. This build: one rough frame draws 0.7 to 6.3 million triangles in 225 to 1,540 draw calls (the table above), against the triangles and the draw calls of `budgets.rough`.
2. Scenery from the pictures (line 149). The kit: UNKNOWN, and the main risk for the Quest stage, if splats are ever used. This build: splats are off (`method.scenery`, as above).
3. Hero things (line 170). The kit: yes, with lighter copies; how light is UNKNOWN. This build: the site carries its models in a smaller written form (batch 54: 531 models, 507 written smaller, 302 MB before and 178 MB after; `src/core/REPORT.md`).
4. Light and the carried light (line 181). The kit: the baked groups carry over in kind, at a cost in memory; the carried light with shadows may be too dear. This build: an early estimate of the baked groups' memory stands in the table above.
5. Fog and sun shafts (line 196). The kit: UNKNOWN; the likely step down is fog by distance and height with shafts on cards. This build: in `spider.test` at the preview tier the room's air took one quarter of a sample (the table above).
6. Water (line 210). The kit: not as it is; the mirrored pass draws the world a second time for each eye; the likely form is a stored reflection and simpler ripples. This build: in `boardwalk.look` the mirror, drawn at 640 by 360, took a little under a third of a sample.
7. The creatures (line 241). The kit: the motion can come down as it is in kind; the surface is what must come down. This build: what of them is built is in the register.
8. Rooms that break (line 264). The kit: partly; stored falls are cheap, the moving surface with spray and foam is not. This build: what of them is built is in the register.
9. The hands and the tools (line 279). The kit: the grips and the tool code carry over; the drawn hand snapping to the authored grip as a real hand grabs is built nowhere yet; tracked hands, controllers and comfort are UNKNOWN. This build: the page shows one button, "Enter with a headset", and a switch for smooth turning (`index.html`); the address word `turn=smooth` sets the same.
10. The performer (line 297). The kit: nothing to bring down; in a headset a person is the walker. This build: the performer's whole take is 684.67 s long; `?mode=autopilot` plays a take of his that the address names with `take=`.
11. Words in the world (line 314). The kit: yes, as it is; whether it is comfortable and readable on a real Quest is UNKNOWN. This build: what of them is built is in the register.

The other sections of `kit/03-METHOD.md` (Determinism and simulation caching, Sound and music, The prompt opening, The live picture, The interface) carry no "On the headset later" line.

## What the emulator runs showed

These are emulator runs on machines that draw in software. Each line is as the log gives it on its day; whether each still holds on today's `main` was not checked again for this paper.

- How a session is entered (`kit/PROGRESS.md`, Decisions made by the Builder, Dec 3, 2026, 5:14 AM MT): the page's own renderer enters the session through `renderer.xr` of three.js, on its one context. The SDK (`@iwsdk/core`) is installed for its build of three.js and for the emulator, and the page imports nothing of it. The button is shown only where the browser says it supports `immersive-vr`.
- Colour in a session (`kit/PROGRESS.md`, Decisions made by the Builder, Dec 3, 2026, 6:28 AM MT): the display's transfer goes into the drawer's shaders by one uniform while a session draws. MEASURED in the emulator: the session's greys are darker than the flat view's, since no last pass runs there. The filmic curve and the grade in a session are an OPEN line for the Quest stage.
- One eye with no size (`src/core/REPORT.md`, "THE RED OF BATCH 12", Dec 3, 2026): entered without asking for two eyes, the emulator lays the first eye over the whole layer and gives the second no width. The page now draws no look for such an eye. STATED: a real headset gives two eyes with a size. UNKNOWN: any headset.
- The near water in the lower part of each eye (`src/core/REPORT.md`, open point 5 of the same report): MEASURED in the emulator with two eyes of 640 by 720, the near water reads dark low in each eye. What a real headset's eye shows there is UNKNOWN.

## What carries over and what must come down

As `kit/03-METHOD.md`, lines 363 and 364, has it (STATED by the kit, not measured):

- Carries over in kind: the stack, the fixed clock, the world data, the mechanisms, the grips and tool code, the creature rigs, the baked light groups, the pick-up messages, the sounds.
- Must come down: the weight of the places and hero things, the carried light's shadows, the mirrored water pass, the view under the surface and the fog with its shafts, the creatures' surfaces, and the particles of the escape.

STATED by others, for the hand-over only (`kit/03-METHOD.md`, line 366): Spark's makers give "Quest 3: 1 million splats or less"; Meta gives a frame 13.7 milliseconds at 72 frames a second.
