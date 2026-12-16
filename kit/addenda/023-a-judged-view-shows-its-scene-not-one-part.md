# Addendum 023 · A judged view shows its scene, not one part of it

A DRAFT. NOT IN FORCE. Nothing in this file holds until the lead has read it and said so in his own words. Until then no step rests on it, `kit/addenda/README.md` does not list it and `kit/PROGRESS.md` logs nothing of it. Where a thing is not ruled, the word OPEN stands in its place, and Part F says in one row what the question is.

From the lead, the Builder of this project, Dec 15, 2026, after the build started. Drafted by the texels view builder on the lead's mail TX-33 of 10:20 PM MT that day, which gives its substance, and on his mails TX-34 of 10:25 PM MT and TX-35 of 10:28 PM MT, which rule on the places the drafts left open; the wording is the drafter's and the lead reads it. The number 022 is kept for an addendum under the heading Tests and is not this file.

This file is read whole when it arrives. It rewrites no kit file and changes no key of `config/showcase.json`, no entry of `world/layout.json`, no test and no check. Nothing in it allows a paid call, a film render, a publish, a removal, or a check loosened or removed.

## Part A · What it rests on

The lines are given by their numbers as the repo stood at commit 35551741c.

- `kit/02-SUBJECT.md`, line 85, the sentence that bears on it: "Inside, the water rises room by room as the walker runs: the flooded room chest-deep, the hall of roots knee-deep and rising, the log run knee-deep and rising."
- `kit/02-SUBJECT.md`, line 509, the sentences that bear on it: "A test view's camera is the layout's camera, wherever it stands." And: "There are three: `roots.test`, `spider.test` and `escape.test`. They share one camera, which stands 0.28 m over the floor (from `world/layout.json`), because that is where the picture's camera sits."
- `kit/PROGRESS.md`, line 641, the rulings of Dec 3, 2026, 10:12 AM MT, (4): "A judged view's state is the key `views.<view>.state` (`preset`, `tick`, `note`)".
- `kit/PROGRESS.md`, line 691, word for word: "Dec 4, 2026, 2:50 AM MT, the lead, on `kit/02-SUBJECT.md`, lines 85 and 509, and addendum 014, rule 7: trial states of three judged views, in `engine_builder`'s branch and not on `main` yet: `logrun.test` at the preset logrun, tick 135 (at tick 0 the first log hangs 0.45 m before the layout's camera and fills the frame); `escape.test` and `escape.walker` at the preset escape, tick 900, the water at 0.197 m under the layout's camera at 0.275 m (at the hall door's set-back state the water stands over that camera; the kit's two lines are with the manager); `causeway.head` keeps the preset causeway, tick 0, and its place moves to the flight's left edge at x -1.8, z 21.05. The record that addendum 012, rule 6, asks for follows when the place is on `main`."
- The lead's mails TX-33 and TX-34 of Dec 15, 2026: the trial states of Dec 4 stand, and both of the kit's lines stand as written; this file says how they are read. No answer of the manager on the two lines is on record, and what waited for the manager is the lead's call since Dec 4, 2026, 12:49 PM MT (addendum 016). So the substance of Parts B to D is the lead's.

## Part B · The rule

Rule 1. A judged view shows its scene and not one part of it.

Rule 2. Where, at the state a view would have, one part fills the frame, or the water's surface stands at or over the view's camera, the view's state moves: `preset`, `tick` and `note` under `views.<view>.state`. Which state it moves to is the lead's ruling. The clause of the water holds for every view but one set under the water on purpose. A view that the kit, an addendum or the record sets under the water on purpose is outside it. As of commit 35551741c there is one such view, `flooded.under`: its camera is the layout's camera of picture 10, "10 Under the water", at y -1.512 where the room's water stands at y -1.2 (`world/layout.json`, area 7); its note under `views` says that the camera stands under the water's top; `kit/02-SUBJECT.md`, line 103, has picture 10 for the head under the water; and `kit/PROGRESS.md`, line 527, the Judged list, holds the view. Whether one part fills the frame is the lead's ruling, view by view, on three numbers taken by code from the scene at the view's state: which part, how far before the camera it stands, and what share of the frame it covers. A picture's look alone is no ground. The builder who finds such a case hands in the three numbers and changes nothing until the ruling. This addendum sets no number, no key and no check for it.

Rule 3. The camera does not move for it. A test view's camera stays the layout's camera, wherever it stands (line 509).

## Part C · The three rows of the record

Rule 4. `logrun.test` stands at the preset `logrun`, tick 135. At tick 0 the first log hangs 0.45 m before the layout's camera and fills the frame.

Rule 5. `escape.test` and `escape.walker` stand at the preset `escape`, tick 900, the two of them at one state and one tick as line 509 asks of a pair. MEASURED at commit 35551741c, with no site built and no picture drawn: the world made anew from the preset with the config's seed and no inputs, stepped tick by tick by the tree's own state (`src/walk/state.ts`), and the water's top read from the hall's sheet (`src/world/pool.ts`). At tick 900 the water's top in the hall stands at y 0.197248, which is 0.077752 m under the camera at y 0.275. It comes over the hall's floor first at tick 773. It stands under the camera through tick 950 (y 0.274873) and at or over it from tick 951 (y 0.276426), so by rule 2 a state of this pair at this preset has a tick under 951. At the hall door's set-back state (`setback.escape.hallDoor`, tick 0) it stands at y 0.5. The test that holds it is `tests/world/risen-water.test.ts`: its line 135 holds the pair at one preset and one tick, and its line 350 holds that the camera of `escape.test` stands over the water at the view's state. The note of `views.escape.test.state` names three limits of that state. These two are known limits of the state and not faults: the walker of the state stands at the altar and not in the hall; and the hall's block hangs in the roof, since it falls only as the walker runs the hall, so no state without inputs has it in the air. The third, that the escape's rows hold no torrents, holds no longer: the note is of Dec 4, 2026, and the torrents of the hall stand in the scene from the escape's first state on (`src/scenes/escape/draw.ts`, lines 14 to 16): their made file since Dec 5, 2026 (commit f041bfb3c), and their water that flies, the sources, since Dec 11, 2026 (commit 5eb0b89ef). MEASURED at commit 35551741c, at the preset `escape` with no inputs: the scene's list holds 9 things of that part, 1 made file and 8 sources, at tick 0 and at tick 900. The note's sentence on it is struck in the step of rule 10. No other state is owed now; whether one is owed is a question for the quality round at the end (F3).

Rule 6. `causeway.head` keeps the preset `causeway`, tick 0. Its place stands at the flight's left edge, x -1.8, z 21.05. It is the one view whose place moved; rule 7 of addendum 014 is read with it (taken from the record, `kit/PROGRESS.md`, line 691, which rules on that rule). The record that rule 6 of addendum 012 asks for stays its own open step in `kit/PROGRESS.md`, Status, and this addendum settles nothing of it (F2). That place was moved by a ruling made before this addendum and is no pattern: from this addendum on, a view's place moves only by an addendum that names the view.

## Part D · The kit's two lines and the manager's word

Rule 7. Line 85 stands as written. Its depths say how far the water comes in each room during the escape. They do not say the water's level at a judged view's tick.

Rule 8. Line 509 stands as written.

Rule 9. The camera's height. `world/layout.json` holds 0.275: the cameras of pictures 07, 08 and 13 share `p` [0.075, 0.275, -15.086], over the floor of the hall of roots (`floor_y` 0). The 0.28 m of line 509 is that number written to two decimals, and the 0.275 m of the record (line 691) is the layout's own number. The two name one height. Line 509 says itself where the number is from: `world/layout.json`.

Rule 10. With this addendum in force the states of the three views of rules 4 and 5, `logrun.test`, `escape.test` and `escape.walker`, are ruled and are trials no longer. What waited for the manager's word on lines 85 and 509 is the lead's call since Dec 4, 2026, 12:49 PM MT (addendum 016), and this is it. The look by day between tick 135 and tick 45 beside `S06` is not owed now: tick 135 stands, and rule 2 is the way if the quality round wants another tick. The notes under the three states are reworded after this addendum is in force, as a step of its own on a numbered mail of the lead's (F1); this addendum changes no note. The note of `escape.test` will then say: under the camera through tick 950, at or over it from tick 951.

## Part E · What is changed and what is not

- No kit file is rewritten. This follows the custom of addenda 012, 014 and 015: where a line of the kit stands and a rule says how it is read, the line is named and is read with the rule. Addenda 017, 020 and 021 are the other custom: they change words of a kit file in place and name the lines. That custom is not used here, since rules 7 and 8 let both lines stand.
- `kit/02-SUBJECT.md`, line 85, is read with rule 7. Line 509 is read with rules 3, 8 and 9.
- No key of `config/showcase.json` changes. The three states and the one place already stand under `views` as the trial of Dec 4 wrote them. Their notes keep their words until the step of rule 10.
- `kit/addenda/README.md` gets one line when this file is in force, and none while it is a draft. `kit/PROGRESS.md` logs it then, and not before.

## Part F · What is open

- F1. The reword of the notes under `views.logrun.test.state`, `views.escape.test.state` and `views.escape.walker.state` (rule 10). It is owed after this file is in force, on a numbered mail of the lead's, and not before.
- F2. `causeway.head`'s record, which rule 6 of addendum 012 asks for (rule 6 of this addendum). It stays its own open step in `kit/PROGRESS.md`, Status.
- F3. Whether the escape pair is owed another state (rule 5). It is a question for the quality round at the end.
