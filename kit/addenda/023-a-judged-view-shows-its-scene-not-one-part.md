# Addendum 023 · A judged view shows its scene, not one part of it

A DRAFT. NOT IN FORCE. Nothing in this file holds until the lead has read it and said so in his own words. Until then no step rests on it, `kit/addenda/README.md` does not list it and `kit/PROGRESS.md` logs nothing of it. Where a thing is not ruled, the word OPEN stands in its place, and Part F says in one row what the question is.

From the lead, the Builder of this project, Dec 15, 2026, after the build started. Drafted by the texels view builder on the lead's mail TX-33 of 10:20 PM MT that day, which gives its substance; the wording is the drafter's and the lead reads it. The number 022 is kept for an addendum under the heading Tests and is not this file.

This file is read whole when it arrives. It rewrites no kit file and changes no key of `config/showcase.json`, no entry of `world/layout.json`, no test and no check. Nothing in it allows a paid call, a film render, a publish, a removal, or a check loosened or removed.

## Part A · What it rests on

The lines are given by their numbers as the repo stood at commit 35551741c.

- `kit/02-SUBJECT.md`, line 85, the sentence that bears on it: "Inside, the water rises room by room as the walker runs: the flooded room chest-deep, the hall of roots knee-deep and rising, the log run knee-deep and rising."
- `kit/02-SUBJECT.md`, line 509, the sentences that bear on it: "A test view's camera is the layout's camera, wherever it stands." And: "There are three: `roots.test`, `spider.test` and `escape.test`. They share one camera, which stands 0.28 m over the floor (from `world/layout.json`), because that is where the picture's camera sits."
- `kit/PROGRESS.md`, line 641, the rulings of Dec 3, 2026, 10:12 AM MT, (4): "A judged view's state is the key `views.<view>.state` (`preset`, `tick`, `note`)".
- `kit/PROGRESS.md`, line 691, word for word: "Dec 4, 2026, 2:50 AM MT, the lead, on `kit/02-SUBJECT.md`, lines 85 and 509, and addendum 014, rule 7: trial states of three judged views, in `engine_builder`'s branch and not on `main` yet: `logrun.test` at the preset logrun, tick 135 (at tick 0 the first log hangs 0.45 m before the layout's camera and fills the frame); `escape.test` and `escape.walker` at the preset escape, tick 900, the water at 0.197 m under the layout's camera at 0.275 m (at the hall door's set-back state the water stands over that camera; the kit's two lines are with the manager); `causeway.head` keeps the preset causeway, tick 0, and its place moves to the flight's left edge at x -1.8, z 21.05. The record that addendum 012, rule 6, asks for follows when the place is on `main`."
- The lead's word of Dec 15, 2026, as his mail TX-33 gives it in short: the trial states of Dec 4 stand; the kit's two lines are changed in one addendum. By point 4 of the same mail both lines stand as written, and this file says how they are read. No answer of the manager on the two lines is on record, and what waited for the manager is the lead's call since Dec 4, 2026, 12:49 PM MT (addendum 016). So the substance of Parts B to D is the lead's.

## Part B · The rule

Rule 1. A judged view shows its scene and not one part of it.

Rule 2. Where, at the state a view would have, one part fills the frame, or the water's surface stands at or over the view's camera, the view's state moves: `preset`, `tick` and `note` under `views.<view>.state`. Which state it moves to is the lead's ruling. OPEN (F1): by what measure one part fills the frame.

Rule 3. The camera does not move for it. A test view's camera stays the layout's camera, wherever it stands (line 509).

## Part C · The three rows of the record

Rule 4. `logrun.test` stands at the preset `logrun`, tick 135. At tick 0 the first log hangs 0.45 m before the layout's camera and fills the frame.

Rule 5. `escape.test` and `escape.walker` stand at the preset `escape`, tick 900, the two of them at one state and one tick as line 509 asks of a pair. At the hall door's set-back state the water stands over the layout's camera. At tick 900 it stands under that camera, at y OPEN (F2). OPEN (F5): the three limits of that state.

Rule 6. `causeway.head` keeps the preset `causeway`, tick 0. Its place stands at the flight's left edge, x -1.8, z 21.05. It is the one view whose place moved; rule 7 of addendum 014 is read with it. OPEN (F3): the record of that place.

## Part D · The kit's two lines

Rule 7. Line 85 stands as written. Its depths say how far the water comes in each room during the escape. They do not say the water's level at a judged view's tick.

Rule 8. Line 509 stands as written.

Rule 9. The camera's height. `world/layout.json` holds 0.275: the cameras of pictures 07, 08 and 13 share `p` [0.075, 0.275, -15.086], over the floor of the hall of roots (`floor_y` 0). The 0.28 m of line 509 is that number written to two places, and the 0.275 m of the record (line 691) is the layout's own number. The two name one height. Line 509 says itself where the number is from: `world/layout.json`.

## Part E · What is changed and what is not

- No kit file is rewritten. This follows the custom of addenda 012, 014 and 015: where a line of the kit stands and a rule says how it is read, the line is named and is read with the rule. Addenda 017, 020 and 021 are the other custom: they change words of a kit file in place and name the lines. That custom is not used here, since rules 7 and 8 let both lines stand.
- `kit/02-SUBJECT.md`, line 85, is read with rule 7. Line 509 is read with rules 3, 8 and 9.
- No key of `config/showcase.json` changes. The three states and the one place already stand under `views` as the trial of Dec 4 wrote them. OPEN (F4): the words of their notes.
- `kit/addenda/README.md` gets one line when this file is in force, and none while it is a draft. `kit/PROGRESS.md` logs it then, and not before.

## Part F · What is open

- F1. Rule 2 names no measure. Is a number, a key or a check owed that says when one part fills the frame, or is it the lead's eye at each view?
- F2. The water's level at the state of the escape pair. The record has 0.197 at tick 900. The step of the escape's water has changed since Dec 4, so the number is written here only on the lead's word.
- F3. `causeway.head`'s record, which rule 6 of addendum 012 asks for, is its own open step in `kit/PROGRESS.md`, Status. Is it settled here or apart?
- F4. The notes under `views.logrun.test.state`, `views.escape.test.state` and `views.escape.walker.state` still say "A TRIAL" and "not ruled", and the escape's says "until the manager's word". The log run's says tick 135 or tick 45 is judged by day beside `S06`. Are the notes reworded when this file is in force, by whom, and is that look by day still owed?
- F5. The three limits that the note of `views.escape.test.state` names for its trial: the walker of the state stands at the altar and not in the hall, the hall's block hangs in the roof, and the escape's rows hold no torrents. Do they stand as the state's own, or is another state owed?
