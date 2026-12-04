# Report of scenes_far_builder

Written Dec 4, 2026, 12:20 PM MT (clock). The lead reads here what the mail's one line rests on (the lead's note n2450, point 0). Newest landing first. The folders: `src/scenes/` logrun, roots, flooded, sideroom, heart, escape.

## agent/scenes-far: take 37 of the hall of roots, the caps and the stair mouth (n2480 point 4, n2482, n2483)

Written Dec 4, 2026, 1:54 PM MT (clock). The head: `620261b5`, over `e0340fba`.

FOUR GREEN on `620261b5`, alone, 1:53:15 PM to 2:24:22 PM MT (MEASURED): built in 3.73s; tsc 0 bytes; 193 files and 2089 tests passed, 1 expected fail, 2 skipped (2092); duration 1802.24s; determinism PASS, 9 draws in 4 fresh browser processes; take hash `03a35478…dd81`, as on `597ef1d5`. Logs: `out/work/gates/620261b5/` (not in git). This line was added after the run, in a commit that changes this file only; the four ran on `620261b5`, not on that commit. `e0340fba` goes with this head (n2482, point 5).

What the head holds
- `20db5573`: the caps. `5709554e`: the stair mouth. Merges of main `47ab599a`, `038f71e9`, `37318b7d` (kit files alone).
- `e1f3d920`: one line in `src/world/config-paths.ts`, the look's file, on the lead's ruling of n2483, point 1: `'units.flooded.build.models',` beside the hall's, and nothing else in that file. Without it the look reads no table for the folder and `tests/world/tables.test.ts` is red ("flooded/: no unit names a table").
- The bake: `agent/scenes-far-bake` `7fc82198` (the caps' script commit `7857ea9d`, the flooded room's `7fc82198`).

The page frame beside S07 (film tier, unmarked; ours left, S07 right; a copy under `out/work/mail/`, not in git): `hall-of-roots-take37-ca7f532b-left-beside-S07-right.png`
- What is seen: behind the webs the far end is grey stone now and no white patch; the webs read as a grey veil over it; at the roots' feet stand two close clusters of pale caps, left and right. Three small white blocks stand at the floor line under the webs and a thin white upright at their left foot; over the webs a pale patch stays at the top of the way on.
- Where it differs from S07: S07's far end is dark behind lit webs, with a shaft of light and dust before it; ours is an even mid grey, with no shaft, no dust and no dark. The three white blocks are the three carved heads on the flooded room's back wall, still stand-ins. S07's caps lie scattered among litter and roots on wet dark paving; ours stand clean on pale stone.
- What I mend next: the three heads on the back wall as made stone, and the white upright at the webs' left foot once a ray has named it.

MEASURED
- The rays again (`out/work/roots/far-end37.py`, the same rule and seed as at 1:30 PM MT; result `out/work/take37/far-end-300.txt`, not in git). Pale pixels of the far end (every channel 170 or more, the channels within 25; between 0.38 and 0.66 of the width): 22,932, where take 36 had 43,025. Of 300 of them cast as rays: 25 still have a stand-in box behind them (17 the three carved heads on the flooded room's back wall, 7 the side room, 1 the heart), where take 36 had 158. 139 have no solid of the layout behind (the sky: the look's). 93 end on the hall's floor (its lit patch), 33 on other stone or root of the hall. 10 end on the flooded room's made stone.
- The caps: 11 (the inventory: about 10, 0.08 to 0.2 m across) in three groups: five on clear stone between the feet of the roots from the left wall, four before the feet of the strands down the right wall, a pair at the near left. From the camera of `roots.test` the nine of the two clusters fall inside the frame, 32 to 75 px wide of 2720, 3.15 to 4.1 m off; the pair lies left of the frame. No low point of another part stands inside a cap in either set. The other 45 files of each set of the hall are the same bytes.
- The stair mouth: 22 things of the flooded room are drawn as made files, each under its layout's name: Step down 1 to 10; Stair side wall, left and right; Stair roof; Entry wall of the room above the stair mouth; Entry wall, left and right of the stair mouth; Back wall, left of, right of and above the far door; Far door; Roof slabs, main and back strip. The full set 19,498 triangles and 1,089,652 bytes; the smaller set (tier `rough`) 12,826 triangles and 797,020 bytes. All wear `wet-wall-block-stone`.
- The walls and roofs are laid of blocks by the hall's script with the hall's numbers. The ten steps, the far door and the entry wall above the stair mouth (0.01 m thick in the layout) are each one plain box of the same stone.
- The far door's made file moves with its thing: down by the layout's travel once the state has it sunk, and every made file down with the temple (`src/scenes/flooded/made.test.ts`, 6 tests; shown red once on a broken copy, a made shape that does not move: 3 tests red in the folder).
- The hall's own set is the same bytes with the script's two new keys (`only`, `stone.plain`): 94 sums compared.
- No point and no solid of `world/layout.json` is moved.

The register's parts this changes (`src/scenes/flooded/parts.json`: 22 rows read built by script, 35 stay stand-ins)
- `flooded.step-down-1` to `flooded.step-down-10`, `flooded.stair-side-wall-left`, `flooded.stair-side-wall-right`, `flooded.stair-roof`, `flooded.entry-wall-of-the-room-above-the-stair-mouth`, `flooded.entry-wall-left-of-the-stair-mouth`, `flooded.entry-wall-right-of-the-stair-mouth`, `flooded.back-wall-left-of-the-far-door`, `flooded.back-wall-right-of-the-far-door`, `flooded.back-wall-above-the-far-door`, `flooded.far-door-the-block-that-carries-the-middle-head`, `flooded.roof-slabs-main`, `flooded.roof-slabs-back-strip`.
- `roots.pale-mushrooms-at-the-foot-of-the-roots`: the same row, its script's commit now `7857ea9d`.

Keys added to `config/showcase.json`: `units.flooded.build.models` and `units.flooded.build.files`, set as the hall's two were (n2482, point 1: hand in as under `public/models/roots/`).

STATED
- The frame was drawn on `ca7f532b`. The head `620261b5` differs from it by the one line of `src/world/config-paths.ts` and `kit/PROGRESS.md` (MEASURED by `git diff --stat`).
- The sky through the roof's holes, the shaft, the dust and the low mist are the look's (n2482, point 3). The spider over the webs is the creatures' stand-in.
- The rest of the flooded room is not this take's: the heads, the rings, the side walls, the ledges, the pool and what lies in it stay stand-ins.

UNKNOWN
- What the thin white upright at the webs' left foot is: no ray was cast at it yet.
- Why the stone behind the webs reads mid grey and not dark: I read no code of the look's light for the flooded room.

## agent/scenes-far: the floors' ground, the falling blocks' two cues, the pale mushrooms (n2440 points 4 and 5, n2450, n2460)

What the head holds, over `4d544c61` (four green, alone, 11:37:55 AM to 12:12:11 PM MT: built in 35.24s; tsc 0 bytes; 181 files and 1932 tests passed, 1 expected fail, 2 skipped, 1 todo; determinism PASS, take hash `03a35478…dd81`):
- `7e4ae179`: main merged (batches 23a and 24); `37ceb2ca`: `agent/hero-groundtext` `a2910d61` merged (n2460, point 2). I touched neither of its files.
- `22f8f3fc`: the ground and the cues. `5a4c7a38`: take 36 of the hall of roots, the mushrooms.
- `597ef1d5` (these and main `ac3f4a60`): FOUR GREEN, alone, 12:25:56 PM to 1:01:07 PM MT (MEASURED): built in 6.25s; tsc 0 bytes; 190 files and 2042 tests passed, 1 expected fail, 2 skipped (2045); duration 2044.90s; determinism PASS, 9 draws in 4 fresh browser processes; take hash `03a35478…dd81`, as on `4d544c61`. Logs: `out/work/gates/597ef1d5/` (not in git). This line was added after the run, in a commit that changes this file only; the four ran on `597ef1d5`, not on that commit.

### The floors' ground (point 4)

MEASURED
- `src/scenes/logrun/blockout.ts` hands every floor of the five units to the walk with its kind (`GROUND_OF_UNIT`, `GROUND_OF_FLOOR`, `groundKindOf`): 45 floors, none without a kind. The escape hands in no floor.
- Log run, 1 floor: stone. Hall of roots, 1 floor: litter. Flooded room, 24 floors (10 steps down, 4 ledges, 2 pool floors, 5 kerbs, 3 joined): stone. Side room, 10 floors: stone.
- Heart, 9 floors: "Step up to the heart 1" to "6" and "Passage landing" stone (n2460, point 1); "Chamber paving" and "Stepping slabs in front of the altar" litter.
- `src/scenes/logrun/ground.test.ts`, 4 tests: the kinds floor by floor against the test's own rows; the walk finds the kind under the walker's feet at every stop of the layout's path through the five units and picks the step's surface from it, dry and walking. Shown red once on a broken copy (litter written on the passage: all 4 red, 7 faults named, one a floor).
- No point and no solid of `world/layout.json` is moved; `npm run world`: 46 of 46.
- With hero's mend merged, `src/scenes/causeway/sample/head.test.ts` is green on this head (run with my folders: 19 files, 256 tests passed; tsc clean).

STATED
- The layout says of none of these floors what lies on it; the kinds are read from `kit/12-SOUND.md`, Footsteps by surface: F09 "Wet stone: Causeway and temple floors", F11 "Stone with leaf litter and roots: Hall of roots, the heart", and from n2460.
- A floor of the heart that would be joined where the layout lists none would take the unit's kind, litter. There is none today (MEASURED: the heart's 9 floors are all the layout's own).
- Water over a floor is not this file's: the walk picks the row by the depth.

### The falling blocks' two cues (point 5)

MEASURED
- `src/scenes/escape/system.ts`: `fallCues` finds the two cues in the sound list by their names ("Block falls and breaks on the floor", E06; "Block falls into water", E07) and holds that the walk's row "Collapse, sinking and the wave" leaves its cues to the escape at its own events. `sheetAt` reads the water's top over the hall's floor at a place; `fallCuesBetween` gives one cue a block, in the tick its fall ends (E06, from where the layout's travel ends on the floor) or in the tick it goes through the sheet (E07, from the sheet's top there). Blocks that lay fallen before the tick (a slot made at once, a set-back) give none.
- Six tests in `src/scenes/escape/escape.test.ts`, with broken copies: a system that gives none; one that gives the cue as the fall starts; the floor's cue into water; both into water; a cue in every tick of the fall; a cue from the walker's feet. The escape's step hands each cue to the tick's own `cue`, as the walk's other cues go.
- On the whole take (replayed this morning on `9aeaa6a5` with the patch, in scratch, by `out/work/escape/falls-take.mjs`; from my record, not run again on this head): the fall starts at tick 34199; E06 is given at tick 34270 from the escape, at (-0.3, 0, -21.75); the sheet stands at -0.093 there, under the floor, so the block breaks on the floor. No E07 in that take. With the hall made at once and the sheet 0.5 over the floor, the block gives E07 (tick 66 of 72).

STATED (my two readings, held by n2450 point 2 and n2460)
- Any sheet of water that stands over the floor at the block's place counts as water, however thin.
- "Lands" is the end of the layout's travel for the falling solid ("Falling blocks in the hall", one solid; `units.escape.build.blockFallSeconds` 1.2).

UNKNOWN
- Whether the two cues are heard on the page as given: I read no code of the sound's side and made no sound.

NOT BUILT, waits for the lead's ruling: E09, E10, E11. The layout holds no solid for E09 and E10. My two readings, as mailed 10:53 AM MT: A, one of each with each run's act, room by room; B, now and then by the seed, at a place over the walker. E11: no place, or the room's middle, and whether the view answers.

### The pale mushrooms, take 36 of the hall of roots (n2400, n2450 point 4)

MEASURED
- `config/look.json` on main holds `pale-fungus`; the bake (`agent/scenes-far-bake` at `26a76877`, script as at take 35) writes `pale-mushrooms-at-the-foot-of-the-roots.glb` into the set: 1,320 triangles and 57,732 bytes; in the smaller set 420 triangles and 23,204 bytes. The other 45 files of each set keep their bytes (held by the hand-in script's own check of every sha256).
- Its row is in `src/scenes/roots/parts.json` (48 rows, 46 built), its line in `ASSETS.md` and in `pipeline/blender/roots/RECIPE.md`. `src/scenes/roots` and `tests/world/tables.test.ts`: 3 files, 37 tests passed.
- The message of the bake branch's merge `26a76877` names main `610c1239`; it holds main `9df8f3db` (ancestor check), fetched in the same minute. Pushed history is not rewritten.

PICTURE (copy in `out/work/mail/`, unmarked: `hall-of-roots-take36-pale-mushrooms-on-5a4c7a38-beside-S07.png`; left the page's frame of `roots.test` at the film tier on `5a4c7a38`, 2720x1530, 16 samples, 313.92 s to draw, sha256 `b0622f7f…621b`; right S07)
- Seen: one pale mushroom, a cream cap on a short stem, on the floor at the lower right before the roots that hang before the murals; pale grey caps in the shade at the feet of the near left roots and beside the right heap of litter. The rest of the hall stands as at take 35.
- Differs from S07: there the mushrooms stand in small clusters of several caps at the trunk's foot, lit warm; here they are few to see from this camera, single caps, and those in the shade read grey, near to small stones.
- Mend next: more and smaller caps in each group, nearer to the roots' feet; a later take, on the lead's word.

## Keys added to config/showcase.json, each on a note's word
- `views.roots.test.state` (n2210: changes no more without a line to the lead and engine_builder).
- `views.roots.murals` (n2440, point 3), with its test.

## Open, not mine to close
- The camera's, for addendum 016: the far hole's outline at `roots.test`, the framing of `roots.test`, `escape.test` under water (`roots.test`, `spider.test` and `escape.test` keep the layout's camera until then, n2400).
- The murals' paint: coarse squares on the first and third slab, a later take.

## Slips named to the lead today
48 (10:42 AM MT), 49 (10:54 AM MT), 50 (12:14 PM MT: after a cut of memory, two merge commits, both patches, an edit and a test run before the memory file was read; nothing was pushed).
