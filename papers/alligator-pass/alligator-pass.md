# The alligator's pass at the broken end of the boardwalk, read by code

Written 6:00 AM, Dec 10, 2026 MT (clock) by creatures_builder, on the deputy's note n3730 (5:50 AM MT, Dec 10, 2026).

This item started at once on the builder's own branch, under the lead's line of 5:30 AM as n3730 copies it: STATED by that note, it lies plainly inside lead-2204 and needs no ruling of his to be read. It changes nothing and nothing of it lands without his word. Whether the tick of the view moves is his to rule.

Every figure below is MEASURED unless it says STATED or UNKNOWN. The tool of every MEASURED figure is `alligator-pass.mjs`, beside this paper, run in node v20.20.2 through Vite's own runner, which loads the TypeScript of the tree as the tests do. Nothing was drawn, no picture and no page was opened, nothing was built, and no file of the tree was written.

## The question

The view `alligator.test` stands at the preset `setback.boardwalk.end`, tick 479 (config/showcase.json, read by the tool). kit/02-SUBJECT.md line 504 has it "taken at the tick the alligator glides past below with its eyes shining in the lantern". Which tick or ticks is that, and how far is tick 479 from them?

## The three chief figures

1. The animal's eyes come onto the walker's line, straight ahead of him, at tick 404 (6.73 s) of the preset, 2.06 m past the deck's end. They are nearest to him at tick 365 (6.08 s); its nose is nearest to him (the rig's own "passes the broken end") at tick 343 (5.72 s).
2. The view's tick 479 lies 75 ticks (1.25 s) after the eyes come onto his line, 114 ticks (1.90 s) after they are nearest, and 136 ticks (2.27 s) after the nose is nearest.
3. In metres: between the tick its eyes are on his line and tick 479 the animal goes 2.75 m on along its line (4.18 m since the eyes were nearest, 4.99 m since the nose was). At tick 479 its eyes stand 2.28 m to his right and 3.61 m past the deck's end, 5.21 m from his eye.

## What was read, and how

- The tree: main at `6bb77535190828a032d26d6ceb7752ac7fada920` (`git rev-parse HEAD` of the tree the tool read; `git status --short` gave no line before the runs and none after).
- The command, from the tree's top: `node <this folder>/alligator-pass.mjs --root . --view alligator.test --out <a folder git ignores>`. Run twice: the three files it writes were the same bytes both times (`cmp`). Their sha256:
  - `774cb4552eaabd82aec04c4664f38acbc8afabdbdfe40fb98c90907776601233  alligator-pass.json`
  - `219af5bfa309b75b3eb4cc8b3def0af8336bec5c704ab4dc070623b24060d92c  alligator-pass.csv`
  - `75ff126b528cbcfb62635e11bcbfced750a6b3f127ecd7f64d2bb8a28c4cbdde  alligator-pass.table.md`
- The world is the one the folders hand in (`gatherSystems` of src/walk/systems.ts). The state is made from the view's preset with the config's seed (1936) and stepped with no inputs, which is how the page makes a view's state (src/capture/interface.ts says so in its own words: "the preset ... with the config's seed and no inputs, at tick ..."). Tick t is the state after t steps; a tick is 0.01667 s.
- The walker: his stop is the last point of the path of area 2 of world/layout.json, [0.00, -0.70, 40.60], where he stops 8 s, which is 480 ticks: tick 479 is the last of them. He heads as the last stretch of that path does. In every tick of the run his feet were 0.000 m from the stop, and the table stood in `boardwalk.end` from the first tick to the last. His eye in the state: [0.00, 0.95, 40.60].
- The deck: the solid of that area on whose top the stop lies, "Boardwalk, last run to the break". Its end lies 0.60 m ahead of the stop, at z 40.00; it is 1.40 m wide. The water there is at y -1.20.
- The animal: where it is comes from its part of the state at every tick. Its nose is the rig's `noseOf`; its eyes are the middle of the two eye bumps of the rig's `eyesOf`, 0.71 m behind the nose along its line; its middle and the tip of its tail lie 1.90 m and 3.80 m behind the nose on the line.
- "Right" and "left" are the walker's, seen from above; "past the deck's end" is along his heading from the deck's end; "degrees down" and "degrees to the right" are from his eye to the animal's eyes.
- A check of the tool against the config: `views.alligator.test.place.lookAt` is [1.30, -1.35, 37.06], and its note says it is the middle of the animal at the view's tick "to the centimetre, as the world's own run gives it". The tool's middle at tick 479 is [1.30, -1.35, 37.06]: 0.0045 m apart.

## What the animal does in this preset

- It starts with its nose at the first corner of its line, 8.60 m along it, and moves in ticks 1 to 517 (8.62 s) at 2.20 m/s, to the next corner past the broken end, 27.54 m along.
- Its line does not run under the planks. It crosses the walker's line 2.04 m past the deck's end, and crosses the deck's width from 1.55 m to 2.52 m past it, from his left to his right.
- It starts to slide under at tick 494 (8.23 s), which is after the 8 s of the stop, and is wholly under at tick 591 (9.85 s). Up to tick 493 it glides at its full height: the top of the rig's eye bumps 0.14 m over the water by its state, 0.18 m as the pose draws it higher.

## The ticks, each against the view's tick

"The view's tick after it" is how far tick 479 lies behind the row's tick: ticks, seconds, and the metres the animal goes on along its line between the two. A row after tick 479 carries minus figures there. In the other columns a minus figure is to his left, or short of the deck's end.

| what | tick | s | the view's tick after it: ticks | s | m along its line | eyes: right, m | eyes: past the deck's end, m | eyes: from the walker's eye, m | eyes: degrees down | eyes: degrees to the right | nose: right, m | nose: past the deck's end, m | under, m |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| firstMoves | 1 | 0.02 | 478 | 7.97 | 17.53 | -8.62 | -8.56 | 11.91 | 9.9 | -132.7 | -8.99 | -7.97 | 0.00 |
| noseNearestStop | 343 | 5.72 | 136 | 2.27 | 4.99 | -1.83 | 0.79 | 3.09 | 41.7 | -52.8 | -1.24 | 1.18 | 0.00 |
| noseEntersDeckWidth | 361 | 6.02 | 118 | 1.97 | 4.33 | -1.28 | 1.15 | 2.98 | 43.5 | -36.1 | -0.69 | 1.56 | 0.00 |
| eyesNearestStop | 365 | 6.08 | 114 | 1.90 | 4.18 | -1.15 | 1.23 | 2.98 | 43.6 | -32.3 | -0.57 | 1.64 | 0.00 |
| eyesEnterDeckWidth | 380 | 6.33 | 99 | 1.65 | 3.63 | -0.69 | 1.53 | 3.04 | 42.5 | -18.1 | -0.12 | 1.95 | 0.00 |
| noseOnWalkersLine | 384 | 6.40 | 95 | 1.58 | 3.48 | -0.57 | 1.62 | 3.08 | 41.9 | -14.5 | 0.00 | 2.04 | 0.00 |
| eyesOnWalkersLine | 404 | 6.73 | 75 | 1.25 | 2.75 | 0.01 | 2.06 | 3.36 | 37.7 | 0.3 | 0.60 | 2.45 | 0.00 |
| eyesLeaveDeckWidth | 426 | 7.10 | 53 | 0.88 | 1.94 | 0.67 | 2.52 | 3.80 | 32.8 | 12.1 | 1.27 | 2.91 | 0.00 |
| middleOnWalkersLine | 436 | 7.27 | 43 | 0.72 | 1.58 | 0.98 | 2.72 | 4.03 | 30.7 | 16.4 | 1.57 | 3.12 | 0.00 |
| tailEntersDeckWidth | 465 | 7.75 | 14 | 0.23 | 0.51 | 1.87 | 3.30 | 4.79 | 25.4 | 25.6 | 2.44 | 3.72 | 0.00 |
| lastOfTheStop | 479 | 7.98 | 0 | 0.00 | 0.00 | 2.28 | 3.61 | 5.21 | 23.2 | 28.5 | 2.87 | 4.02 | 0.00 |
| theView | 479 | 7.98 | 0 | 0.00 | 0.00 | 2.28 | 3.61 | 5.21 | 23.2 | 28.5 | 2.87 | 4.02 | 0.00 |
| tailOnWalkersLine | 488 | 8.13 | -9 | -0.15 | -0.33 | 2.54 | 3.81 | 5.49 | 22.0 | 30.0 | 3.14 | 4.20 | 0.00 |
| startsUnder | 494 | 8.23 | -15 | -0.25 | -0.55 | 2.72 | 3.94 | 5.68 | 21.3 | 30.9 | 3.32 | 4.33 | 0.01 |
| tailLeavesDeckWidth | 510 | 8.50 | -31 | -0.52 | -1.14 | 3.21 | 4.27 | 6.22 | 20.4 | 33.4 | 3.80 | 4.66 | 0.11 |
| lastMoves | 517 | 8.62 | -38 | -0.63 | -1.38 | 3.41 | 4.40 | 6.45 | 20.1 | 34.3 | 4.00 | 4.80 | 0.16 |
| whollyUnder | 591 | 9.85 | -112 | -1.87 | -1.38 | 3.41 | 4.40 | 6.63 | 24.1 | 34.3 | 4.00 | 4.80 | 0.65 |

The names in the first column:

- `noseNearestStop`: the nose is nearest to the walker's stop, seen from above. It is the tick nearest to the rig's own number for the pass (`passAtM`, 21.18 m along the line; the nose is 2.17 m from the stop then).
- `noseEntersDeckWidth`, `eyesEnterDeckWidth`, `eyesLeaveDeckWidth`, `tailEntersDeckWidth`, `tailLeavesDeckWidth`: the first and the last tick at which that point lies within the deck's width, carried on past its end.
- `eyesNearestStop`: the eyes are nearest to the walker's stop, seen from above.
- `noseOnWalkersLine`, `eyesOnWalkersLine`, `middleOnWalkersLine`, `tailOnWalkersLine`: the first tick at which that point is on the walker's line or to the right of it.
- `startsUnder`, `whollyUnder`, `firstMoves`, `lastMoves`, `lastOfTheStop`, `theView`: as they say.

Every tick in which the animal moves or sinks stands in `alligator-pass.csv` (ticks 1 to 591), with the nose, the eyes, the middle and the tail against the walker's line and the deck's end. `alligator-pass.json` holds the full figures and the points.

## Which ticks "glides past below" can mean

The words do not name a point of the animal, so three readings are given, each MEASURED; the lead rules which stands.

- The nose passes the broken end, as the rig counts the pass: tick 343 (5.72 s). The eyes are then 1.83 m to his left, 0.79 m past the deck's end, 41.7 degrees down from his eye.
- The eyes are nearest to him: tick 365 (6.08 s): 1.15 m to his left, 1.23 m past the deck's end, 2.98 m from his eye, 43.6 degrees down.
- The eyes are straight ahead of him: tick 404 (6.73 s): 2.06 m past the deck's end, 3.36 m from his eye, 37.7 degrees down. Some part of its body lies on his line from tick 384 (6.40 s), the nose, to tick 488 (8.13 s), the tip of the tail.

So the pass below him, by any of the three, lies in ticks 343 to 404. Tick 479 is 75 to 136 ticks later, 2.75 to 4.99 m further along its line.

At tick 479 itself: the nose is 2.87 m to his right and 4.02 m past the deck's end; the eyes 2.28 m to his right and 3.61 m past it, 23.2 degrees down and 28.5 degrees to the right of his heading; the tip of the tail is still 0.26 m to his left, 1.86 m past the deck's end. It has not begun to slide under.

My recommendation, for the lead to take or leave: if the view is to show the words of line 504, I would take the reading "the eyes straight ahead of him", tick 404 (6.73 s): its eyes then lie straight ahead of a walker who stands at his stop and looks down past the deck's end. I change no config line.

## What this paper does not tell

- Whether its eyes shine in the lantern at any tick: UNKNOWN without a draw.
- Whether anything stands between the walker's eye and the animal at a tick (the deck's end, the loose plank at the break, the branch): UNKNOWN; not measured here.
- Where the eyes of the built body stand against the rig's eye bumps: UNKNOWN; the tool reads the rig, not the built file.
- The performer's whole take: not read. The figures are those of the view's own state: the preset, no inputs. STATED from src/creatures/alligator/system.ts: where the walker is at the broken end before the animal is at its corner, it glides on from where it has come to, "at the same speed, late".
- If the tick moved, the look point would no longer be the animal's middle: the config's note ties `place.lookAt` to the view's own tick. The middle at each tick named above is in `alligator-pass.json` (at tick 404: [-0.96, -1.35, 38.63]; at tick 365: [-2.14, -1.35, 39.44]).

## Lines that read against each other (named, none settled)

- kit/02-SUBJECT.md line 504 ("at the tick the alligator glides past below"; the same words in kit/04-LOOK.md line 64 and kit/07-QUALITY-BAR.md line 162) against kit/02-SUBJECT.md line 503 ("has passed the deck's end and glides off to the right of the deck") with the note of `views.alligator.test.state` in the config ("One state for the three views"). The config has the second.
- The same note of the config says that at its tick "the alligator glides on its line below the end of the deck". MEASURED at tick 479: its nose is 4.02 m and its middle 2.94 m past the deck's end.
- kit/02-SUBJECT.md line 504 and kit/04-LOOK.md line 64 have the line crossing "half a metre past the end of the deck", and kit/07-QUALITY-BAR.md line 132 has it crossing the deck's width "at z 39.3 to 39.6". The note of the animal's solid in world/layout.json has it "across the axis 2.0 m past the broken end" (re-laid in the sixth pass). MEASURED from the line as the layout has it: 2.04 m past the deck's end on the walker's line; the deck's width from z 38.45 to z 37.48.

## Files beside this paper

- `alligator-pass.mjs`: the tool. `paper.mjs`: writes this text from the tool's figures, so that none is copied by hand.
- `alligator-pass.json`, `alligator-pass.csv`, `alligator-pass.table.md`: what the tool wrote.
