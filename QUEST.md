# Hand-over notes for the Quest stage

This file is for whoever plans the version that runs on Quest headsets. The kit asks for it in `kit/09-QA-GAUNTLET.md`, line 126, `kit/08-BUILD-ORDER.md`, line 270, and `kit/03-METHOD.md`, lines 362 and 367: every measured number of this build with where it was measured, what is UNKNOWN on a real headset, and for each method of `kit/03-METHOD.md` what would have to change.

It was written on Dec 9, 2026, on `main` at `d59e1344`, while the build is still running. It is a hand-over paper kept as the build goes, not a closing report: a number here is the newest one found on `main` on that day, with its date and its commit beside it, and an older number may no longer hold for today's world. For the controls as of Dec 19, use [A first try on a real Quest](#a-first-try-on-a-real-quest). The earlier measurements do not establish how a real headset will behave.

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

## What was built by method at the Dec 9 reading

Some parts of the world are built and some are still stand-ins. This file holds no count of them: the register moves with the build, and a count written here would be an old one. The register is `parts/PARTS.json`, written by `npm run parts`:

- `counts` gives the rows by state: built, stand-in, fallback, ended.
- Each row names its part, its `state`, a `mark` where an addendum ended it, and under `method` the section of `kit/03-METHOD.md` that plans how its part is made. The rows of one method, counted by state, say what of that method is built on the day.

A stand-in is a plain shape that holds the place of a thing not built yet. An ended row is a part that an addendum ended. "Built" is the register's own word for a row that is no longer a stand-in. It says nothing of how the part looks.

## For each method, what would have to change

Each line "The kit" is a reading of `kit/03-METHOD.md`, not a measurement (its line 361). Each line "This build" describes `main` at the Dec 9 reading. For the current counts by method, see the register.

1. The places (line 121). The kit: the kind of scenery a headset draws most cheaply, but not at this weight; fewer triangles, smaller maps, fewer scattered pieces; how far down is UNKNOWN. This build: one rough frame draws 0.7 to 6.3 million triangles in 225 to 1,540 draw calls (the table above), against the triangles and the draw calls of `budgets.rough`.
2. Scenery from the pictures (line 149). The kit: UNKNOWN, and the main risk for the Quest stage, if splats are ever used. This build: splats are off (`method.scenery`, as above).
3. Hero things (line 170). The kit: yes, with lighter copies; how light is UNKNOWN. This build: the site carries its models in a smaller written form (batch 54: 531 models, 507 written smaller, 302 MB before and 178 MB after; `src/core/REPORT.md`).
4. Light and the carried light (line 181). The kit: the baked groups carry over in kind, at a cost in memory; the carried light with shadows may be too dear. This build: an early estimate of the baked groups' memory stands in the table above.
5. Fog and sun shafts (line 196). The kit: UNKNOWN; the likely step down is fog by distance and height with shafts on cards. This build: in `spider.test` at the preview tier the room's air took one quarter of a sample (the table above).
6. Water (line 210). The kit: not as it is; the mirrored pass draws the world a second time for each eye; the likely form is a stored reflection and simpler ripples. This build: in `boardwalk.look` the mirror, drawn at 640 by 360, took a little under a third of a sample.
7. The creatures (line 241). The kit: the motion can come down as it is in kind; the surface is what must come down. This build: what of them is built is in the register.
8. Rooms that break (line 264). The kit: partly; stored falls are cheap, the moving surface with spray and foam is not. This build: what of them is built is in the register.
9. The hands and the tools (line 279). The kit: the grips and the tool code carry over; the drawn hand snapping to the authored grip as a real hand grabs is built nowhere yet; tracked hands, controllers and comfort are UNKNOWN. This build: the flat page offered "Enter with a headset" and a smooth turning switch (`index.html`); the address word `turn=smooth` set the same option. That is the older panel, not the start screen. For the current entry choices, see [A first try on a real Quest](#a-first-try-on-a-real-quest).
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

## The address decides whether a headset can enter

Found on Dec 14, 2026, at 15b8e3cb44d52f0f6907cc69e72b1be1363adfdc, by reading the files as text: nothing was run and no address was opened. In this section MEASURED means read in the files at that commit, not run. Before this section this file named the host nowhere. The address the page is opened at decides whether the button of line 80 can show at all. This section describes the older panel. The start screen can now explain a refusal; see [A first try on a real Quest](#a-first-try-on-a-real-quest) for the current steps.

What the page asks before the button shows, in order (MEASURED; the answer sets the panel at `src/capture/interface.ts`, line 782):

1. Whether a panel is wired at all: only where the world is drawn, in the mode `live`, or in `autopilot` where the address asks for the headset (`src/capture/interface.ts`, lines 183, 567 and 772). A page in `probe` or `capture` has no button. The panel stands hidden in the page from the first (`index.html`, line 32).
2. Whether the page is the top page or sits inside a frame (`src/capture/host.ts`, line 35). This is written down only; it refuses nothing.
3. The browser's policy object, `document.permissionsPolicy` and then `document.featurePolicy` (lines 39 to 43), and whether the browser lists the feature at all (line 55). Where the page cannot ask, the answer is unknown and the page goes on to step 6.
4. The policy's answer for the feature that `host.xrCheck` names, `xr-spatial-tracking` (`config/showcase.json`, line 125): allowed, not allowed or unknown (`src/capture/host.ts`, lines 64 to 66).
5. Where the answer is not allowed, the browser is asked nothing more and the button stays away (`src/capture/headset.ts`, line 204).
6. Whether the browser has `navigator.xr` (line 206), and then the one question to it, whether it supports `immersive-vr` (line 208). Only a plain yes shows the button; a fault thrown by the browser counts as no (lines 209 to 211).

- MEASURED: at the Dec 14 reading, a refusal at any of these steps shows nothing. The panel stays hidden and the page writes no sentence; `tests/core/page.test.mjs`, line 5295, words it as the start panel that "stays away and takes no room". A walker with a headset sees a page without a button and is not told why.
- MEASURED: a session is asked only from a press of the button (`src/capture/interface.ts`, lines 769 to 771), with the floor space `local-floor` required and `hand-tracking` asked for and not required (`src/capture/headset.ts`, lines 171 and 223). At that commit a refused press is written to the console only (`src/capture/interface.ts`, lines 147 and 777). The sentence at a refused press is being built on Dec 14, 2026; see [the current checklist](#a-first-try-on-a-real-quest) and read the progress record for its state (`kit/PROGRESS.md`).
- What the host must give. STATED by `kit/05-ARCHITECTURE.md`, line 276: "A headset can enter the world only from a page that is allowed the browser feature named in `host.xrCheck`, over HTTPS." So the address needs the safe scheme, and the page must be the top page or sit in a frame that grants that feature. STATED by the names of the cases of `tests/core/page.test.mjs`, lines 5288 to 5292 (not run for this paper): inside a frame of another origin whose `allow` does not name the feature, "the page does not ask the browser"; where the `allow` names it, the page asks.
- MEASURED: the code under `src` asks nothing of the address itself (the word `isSecureContext` stands nowhere in it), and `vercel.json` sets no headers.
- STATED by public papers, named here without their addresses. The W3C's paper "WebXR Device API": `navigator.xr` is given to a safe context only; an immersive session is refused where the page's origin is not allowed `xr-spatial-tracking`; the feature's default allowlist is `self`; the floor space `local-floor` always requires the wearer's consent. MDN's page on starting a WebXR session: a session must be asked from the handler of a user's act, such as a click. MDN's page on the `Permissions-Policy` header: a frame's `allow` can pass on only what the outer page itself holds.
- MEASURED, the two lines the page writes in its probe text (`src/capture/host.ts`, lines 72 and 73): "top page: yes (not inside a frame)" or "top page: no (inside a frame)", and the feature's name with the words "allowed to the page:" and the answer. They stand after the line "frames a second (median)" and before the last line, "commit:", which names the commit the page was built from, or "unknown" (`src/capture/interface.ts`, lines 1315 to 1317). The same two facts stand under `host` in the page's `info()` (line 827). The probe shows the two lines and never the button (step 1).
- The working copy's address, STATED by the files as they stood on Dec 10 and 11, 2026: "The address the site is shown at lies inside a frame whose policy does not allow the feature a headset session needs" (`tests/core/headset-quiet.test.ts`, lines 1 and 2); "The working copy is shown inside the hosting's frame" (`vite.config.ts`, line 162); "where a frame forbids xr-spatial-tracking the browser is not asked" (`kit/PROGRESS.md`, line 3085, Dec 10); "a look with no account is refused: private as meant" (line 905, Dec 11). By step 5 the button does not show at such an address. Whether that holds today is UNKNOWN, and so is whether the hosting has an address that serves the site as its own page: no address was opened for this paper. Which commit that copy holds: see the Status row of the progress record.
- What delivery asks, STATED. Check 15 of `kit/09-QA-GAUNTLET.md`, line 44: "The live address is allowed the feature in `host.xrCheck`", proved by "The `hostcheck` record". `tools/hostcheck.mjs`, lines 5 and 8 to 10: where the build's browser cannot reach the world at the address (a sign-in wall, no network) the line "reads UNKNOWN and never passes by silence", and at delivery "anything but a measured "allowed" at the address fails". `kit/addenda/001-hosting-pushes-opener.md`, line 61: "The result that counts is the one measured at the live address at delivery." The open item in `kit/PROGRESS.md`, line 1099: "a real headset and the permission (`host.xrCheck`): UNKNOWN until Vercel at delivery."
- Where the feature is not allowed, `kit/05-ARCHITECTURE.md`, line 276, goes on: "find the address that serves the site as its own page, or publish it a second way, and give that address in every status as the one to open in a headset". `kit/addenda/001-hosting-pushes-opener.md`, line 61, binds it: ""Publish it a second way" never means publicly, and never on another host." The hosts are named in `config/showcase.json`, lines 123 and 124.

## A first try on a real Quest

The original checklist came from a text reading on Dec 14, 2026, at `15b8e3cb44d52f0f6907cc69e72b1be1363adfdc`. The instructions were checked against the source again on Dec 19, not on a headset. Earlier file and line references identify the Dec 14 reading. Record the first Quest player’s account "in his words with the date, as STATED by him" (`kit/03-METHOD.md`, line 367).

1. Open the plain HTTPS address in the Quest browser with both controllers ready. Leave off review settings such as `?mode=live`. Time the loading line until **Begin the expedition** is ready, not until the boat moves. The boat waits for your press. Record a message instead if loading stops (load time: this file, line 19; first fetch: line 41).
2. When Begin is ready, look for **Walk on this screen instead**. If that choice is visible, Begin will ask for a headset session. Leave **Smooth turning** off to try snap turns first. The older **Enter with a headset** button (`index.html`, line 33) is optional on the flat page. A live review address skips the start page and starts the walk automatically after a successful load; use the older button there if available, or return to the plain address to try the opening boat ride.
   - **No offer:** Begin alone starts a flat walk where available. A touch-only screen may just direct you to a computer or a headset browser. There may be no explanation if the browser lacks a headset interface or simply answers no. An offer can arrive even after loading. If both choices appear before you begin, continue to step 3.
   - **Explanation before a press:** Note whether the page says it is inside another page, its policy blocks entry, or the browser refused to say whether a session can start. If shown, try **Open this address in a tab of its own** and check again. This is not a failed entry attempt. If an offer appears late, follow step 3 when Begin is ready. Otherwise stop here.
3. With both choices visible, press **Begin the expedition**, not the flat alternative. Answer any headset prompt. If entry fails, record the reason after “Swamp Temple Expedition could not enter the headset.” You can retry from the start page or walk on the flat screen. Continue the headset checks only if the swamp surrounds you. Check for a full picture in each eye and whether the virtual floor matches the real one. Open question: "Whether a session opens and holds on a real headset is UNKNOWN until one is tried." (`kit/addenda/008-the-layouts-sixth-pass.md`, line 102); two eyes with a size (this file, line 82); the height the eyes stand at, which check 14 tries on the emulator only (`kit/09-QA-GAUNTLET.md`, lines 18 and 43).
4. Stay still in the boat while it brings the walker to the dock, and say how being moved without stepping feels. Stop if uncomfortable. "Whether any of it is comfortable in a real headset is UNKNOWN" (`kit/09-QA-GAUNTLET.md`, line 49, of the boat and the set-back; the boat is named in `kit/02-SUBJECT.md`, line 368).
5. Hold up both controllers. Compare the drawn hands with yours for position and lag (this file, line 21). Squeeze a grip to close a hand and release it to open. For a dropped tool, open, reach down and squeeze again; use both hands for the disc. If hand tracking is available, try a pinch while stationary. The old note “Walking and turning take a controller's sticks; bare hands reach and grab.” (`src/capture/interface.ts`, line 49; `src/capture/headset.ts`, line 164) assumes the device supplies the hand pose and pinch. Return to the controllers for sticks, face buttons and triggers.
6. Push the left stick forward to walk. Push the right stick sideways to snap 45 degrees and let it centre before the next turn (`src/capture/headset.ts`, lines 4, 5 and 59; `src/capture/hand-side.ts`, line 5; `config/showcase.json`, lines 1745 and 1746). Press the upper right face button to compare smooth turns without leaving the session. The pre-entry switch (`index.html`, line 34) is not the only way now. Hold the lower right face button to duck; release to rise. Press the upper left face button to pause and again to resume. "Comfort on a real headset is UNKNOWN." (`kit/02-SUBJECT.md`, line 363, of the walking speed and the turn rules).
7. If comfortable, look from side to side while walking. Note stutter or any sense that the picture moves with your head instead of staying in place. This is not a frame-rate measurement (this file, lines 17 and 39). Record the probe of line 26 separately; it is not a reading from this walk.
8. Look out over the swamp, then down at the water near the feet. Note whether the picture is too dark in a session, an OPEN line of this file, line 81, and whether the near water reads dark low in each eye (line 83).
9. Stand still where something is to be done until words appear in the air, and say whether they can be read without leaning in. The kit says: "Whether it is comfortable and readable on a real Quest is UNKNOWN" (`kit/03-METHOD.md`, line 314; this file, line 72); the starting number is 1.5 m (`messages.readDistanceM`, `config/showcase.json`, line 2076).
10. If comfortable, use the left stick to walk off the broken end of the boardwalk into the water beside the path, on purpose (`kit/02-SUBJECT.md`, line 266), and say what was seen at the moment of being put back and how it felt. The kit says: "Comfort on a real headset is UNKNOWN." (line 313, of the flash).

- At the end of the expedition, hold both controller triggers together for two seconds to start again. Grips and pinches do not count. Release either trigger early and the count resets. A set-back on the path is not the ending.
- If the page reloads or the browser closes, record where it happened. This is a clue, not a memory measurement (this file, line 18).
- Whether the private working copy permits entry today is UNKNOWN. Neither the offer nor the own-tab link proves permission at delivery (check 15 of `kit/09-QA-GAUNTLET.md`, line 44). Record the address you tried. If the probe works there, record the build it identifies. The progress record names the last confirmed update, which may not be the version you saw.

On Dec 14, 2026, the notes marked readiness of the headset button, the first view, hands between ticks, word height and the set-back sign as being built. See the progress record for their status. The comfort notes below also describe that earlier build, not the current controls.

## What the kit does not yet say about comfort

Found on Dec 14, 2026, at 15b8e3cb44d52f0f6907cc69e72b1be1363adfdc, by word search of the kit at that commit: nothing was run. On a real headset the kit's one word on comfort is UNKNOWN (`kit/03-METHOD.md`, lines 31 and 365). Its one stated rule is `kit/02-SUBJECT.md`, line 376: "Comfort: the horizon never moves." In that file the word comfort stands in lines 313, 334, 363 and 376 only. Each row below is an open line for the Quest stage: something the kit does not yet say (MEASURED: its words were searched for in the kit and not found), with the kit row it sits beside. None is a fault of the build.

- Turning: why 45 degrees a snap and 90 degrees a second when smooth. Beside `kit/02-SUBJECT.md`, line 363: "These are the planner's starting numbers" (`config/showcase.json`, lines 1746 and 1747).
- Turning: a narrowing or darkening of the view while the walker turns or walks. Beside the same line 363.
- Turning: turning by the walker's own body alone, with no stick. Beside the same line 363.
- Turning: a way to change the turning once inside a session. Beside `config/showcase.json`, line 1748: "smooth turning is an option the walker can switch on". As built the switch stands on the flat page (`index.html`, line 34), so it is set before entering.
- Height: a walker who sits or is short. This is an all-ages walk (`kit/00-README.md`, line 3): children will wear the headset. Beside `kit/02-SUBJECT.md`, line 354 ("The walker stands.") and line 509 ("in every mode"); the plan's eye height is 1.65 m (`walk.eyeHeightM`, `config/showcase.json`, line 1733). MEASURED as built: in a session each eye is drawn "from the device's own head pose on the rig of the state" (`src/capture/interface.ts`, line 49), so the eyes stand where the wearer's own head is.
- Height: the rules that go by the eyes, for such a walker. Beside `kit/02-SUBJECT.md`, line 307 ("The water gets the walker when it closes over his eyes.") and line 364 ("The water goes by the eyes, not by this shape."). Whether the rising water reaches a lower head sooner is UNKNOWN.
- Height: an option that lifts a seated or short walker to the plan's eye height. Not built today. Beside the same line 509.
- Height: the words of the next owed act stand "at the height of a walker's eyes over the rig (walk.eyeHeightM)" (`src/core/hint-session.ts`, line 7). The height of the words in a session: being built on Dec 14, 2026; read the progress record for its state.
- The set-back's sign: its strength and colour in a headset. Beside `kit/02-SUBJECT.md`, line 313 ("The flash is one short flash of the whole picture, never a strobe.") and `danger.flashSeconds`, 0.5 (`config/showcase.json`, line 1781). On the flat page it is a white cover (`index.html`, line 12). The sign of a set-back in a session: being built on Dec 14, 2026; read the progress record for its state.
- The set-back's sign: whether it may be softer in a headset, and what is shown to a walker who must not be shown flashes. Beside line 376 ("The only flash of the whole view is the set-back's.").
- The set-back: the facing after it. The kit names a facing for one of the seven points only (`kit/02-SUBJECT.md`, line 266: "facing the temple"). STATED by the names of the cases of `src/walk/setback.test.ts`, lines 110 and 124 (not run for this paper): each cause has "a point and a facing in world/layout.json", and the walker is put back "facing as the layout has it". The kit does not say what that facing means for a wearer whose own head is turned another way, nor whether a view turned for the wearer is comfortable.
- The set-back: what the view shows while the walker is moved, and whether there is a wait before the walker may move again. Beside line 296; the one wait the kit gives is at the spider (line 292: "not under 1 s").
- The boats: how the boat at the end starts, at once or gently; whether a boat turns the walker's view with it; whether the walker may walk or turn while carried. Beside line 368 and `kit/addenda/009-the-layouts-seventh-pass.md`, lines 57 and 80 ("with no walker input"). The speed is the builder's: "The kit and the layout give the line and no speed" (`config/showcase.json`, lines 919 and 920).
- Starting the walk again at the ending. Line 368 names what moves the walker ("Two more things move the walker here") and does not name it; the kit speaks of starting again only at a reload (`kit/09-QA-GAUNTLET.md`, line 48: "a reload starts the walk again from the start with no error"). At that commit it is a key of a keyboard (`src/capture/interface.ts`, lines 681 to 684). Walking again at the ending: being built on Dec 14, 2026; read the progress record for its state.
- Low places: a walker who cannot bend down to the ring under the surface. Beside line 102 ("one is found by putting the head under the water") and line 365, which gives the desktop a key that "lowers the head".
- Rest: a rest or a pause inside a session, and leaving a session and coming back. Beside line 376.
- Hands: a left-handed walker. `src/capture/interface.ts`, line 49, lists "a switch for a left-handed walker" as not built; the main hand is the right (`src/capture/hand-side.ts`, line 5). Beside line 354.
