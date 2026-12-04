# Report of scenes_far_builder

Written Dec 4, 2026, 12:20 PM MT (clock). The lead reads here what the mail's one line rests on (the lead's note n2450, point 0). Newest landing first. The folders: `src/scenes/` logrun, roots, flooded, sideroom, heart, escape.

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
