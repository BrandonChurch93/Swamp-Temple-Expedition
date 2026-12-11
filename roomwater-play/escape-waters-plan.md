# The escape's two waters: the plan before building (job 2 of the deputy's note n4041)

Written by `/root/room_waters_builder`, Dec 11, 2026, 2:27 AM MT. Read at main `3be963e78` (the escape's files are the same on my branch `agent/roomwater-door-rolls`, 706ca7c4d). By reading code and by node only: no picture opened, nothing drawn, nothing built, no test moved.

## 1. What draws each today (MEASURED by reading)

- The rising water. `risingOf(slot, world)` of `src/scenes/escape/draw.ts` (line 21) hands one grey stand-in sheet (`is: 'standin'`, `standIn: true`, shape `water`) over the box that `waterOf` hands the walk, its top at the slot's surface. `drawing.draw` (line 52) puts it through `lowered(...)` of `./sinking.ts`, which lowers only things that read `standin`. The look under `src/world/` (pool.ts) lays a room's water where such a sheet stands. Row `escape.the-rising-water`: stand-in, made by stand-in, method "Rooms that break".
- Its spray. Nothing draws it. `src/core/draw.ts` has four kinds of thing (stand-in, words, built model, built water) and none for particles; no file under `src/scenes/escape/` or `src/world/` names spray (the word stands only in the config's method and fallback lines of the unit).
- The torrents. No sheet and no thing of the layout: one made file by Blender script, `public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb` (the table: 157,504 triangles, 2 torrents, 56 pieces of foam, box x -2.7 to 2.7, y 0 to 2.9928, z -20.149 to -16.313, last take Dec 8), drawn as a `BuiltModel` by `dressingOf` of `./made.ts` from the escape's first state on, lower with the temple. It carries the flag of a stand-in for one reason: its row reads stand-in (`readsStandIn`, made.ts; the deputy's notes n3658 and n3659 of Dec 9). Row `escape.torrents-through-the-side-walls-of-the-hall`: stand-in, made by stand-in, naming the made file. The row has never read built (added Dec 5, f041bfb3c).

## 2. What I would draw

- The rising water: the same sheet handed through `builtWaterOf` (src/core/draw.ts), as the heart does (src/scenes/heart/draw.ts line 41; the lead's ruling of Dec 10, 11:50 PM MT on ruling W3): once, `is: 'water'`, flag false, same shape and pose, and nowhere as a stand-in. It is turned after `lowered(...)`, so `sinking.ts` keeps every line and the sheet still goes down with the room. `risingOf` itself stays as it is (three files under tests/world call it). Row: built, by code, files `src/core/draw.ts` and `src/scenes/escape/draw.ts`, `planned` = kit/03-METHOD.md, "Rooms that break", words "The rising water is a moving surface"; name "The rising water (first pass, unjudged: handed in as a built sheet of water by builtWaterOf; its spray is not drawn)".
- Its spray: I would draw none in this pass. A spray "as particles from the tick and the seed" (kit/03-METHOD.md line 248) needs a kind in the engine's contract and a drawer in the look, neither mine. The row's name would say so.
- The torrents: they cannot be a built sheet. `builtWaterOf` takes a flat sheet in plan with a depth, and the look lays a level surface there; water falling from a wall 2.5 to 3 m up is none. What I can do in the folder: keep the made file as it is drawn and let the flag fall by its row reading built, by script, the script named with branch, commit and path as `escape.test.ts` asks of every built row.

## 3. Two questions that are not mine to settle

- Is "a built sheet" for the torrents meant as the made file with the flag down? If a sheet of water is meant, I cannot make an honest one.
- The kit plans the torrents "as particles from the tick and the seed" (kit/03-METHOD.md line 248); the file is a mesh made by script. A row that reads built on it bends that sentence against rule 54 of addendum 005 unless the lead rules the script's file a better technique. That waits for the lead's ruling; I would name it in the first line of the hand-in.
- Beside these, RECKONED: with these two rows and Near's swamp built, the escape's parts.json holds no stand-in row (6 of 6; 3 of 6 today). Rule 57 of addendum 005 starts the quality clock "when the first scene has no stand-in by rule 54". The clock is stopped by your standing word; I start nothing.

## 4. The checks that pin a placeholder water (by file and title; none touched)

1. `src/scenes/escape/escape.test.ts`, "keeps a parts.json that is the list of what it draws, and a list with a row less is caught". Three pins in it: (a) line 276 with 265: a row that reads built with no made file is a fault, and line 278 asks that the rising row turned built be caught; (b) lines 279 and 280: a handed-in file whose row still waits must exist, and the torrents are the only one; (c) line 289: the file must equal the layout's rows, each a stand-in, save the rows of handed-in files.
2. `src/scenes/escape/escape.test.ts`, "is one sheet at the height the walk is handed, in every state of a room and as it rises, and none outside the rooms" and "fails on a broken copy: a sheet left where the water started, a sheet left out, a sheet drawn where no water stands": `risingFaults` (line 303) counts only things that read `standin`.
3. `src/scenes/escape/made.test.ts`, "gives a handed-in file the flag of a stand-in exactly where its row reads stand-in (the torrents), and calls a flag that does not match its row a fault, both ways: ...": line 424 asks for at least one handed-in file whose row waits, and line 441 takes the first for its broken copy. The torrents are the only one.

What I would ask to change in them, after the heart's own pattern (648792c94, 93f507bc4): in 1, the exception for a water drawn as a built sheet (reads built, by code, names no script; its broken copy the row read as a stand-in), and the rising row read as the row it began as for the layout's list; in 2, the sheet read in either kind and held to be built, once, flag false; in 1(b) and 3, the waiting row made in a copy of the list (a built row turned back) where none stands on disk. Near's swamp meets the same case 1.

Not pinned, and left alone: `tests/world/flood.test.ts`, `tests/world/built-rooms.test.ts`, `tests/world/plain-water.test.ts` call `risingOf` itself and hold both kinds; `src/scenes/escape/torrents-top.test.ts`; the case of made.test.ts that holds the dressing to its rule; `src/scenes/logrun/checks.ts` (its two helpers read stand-ins and take the rising water as the unit's own: no line moves).

## 5. What I would add

`tests/scenes/escape-waters.test.ts`, after `tests/scenes/hero-heart-water.test.ts`: at every state of the escape and with the water risen, the rising water once as a built sheet, flag false, equal to `builtWaterOf` of the sheet `risingOf` gives, lowered as the room is; its row built by code; broken copies (the grey sheet beside it, the sheet not lowered, the row read stand-in). `src/scenes/escape/draw.ts` is loaded by the page, so `tests/core/page.test.mjs` runs beside; whether this machine can run it is UNKNOWN.
