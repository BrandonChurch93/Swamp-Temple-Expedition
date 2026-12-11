# What of mine a visitor still cannot see or do on the way (n4011)

Written 01:02 AM MT, Dec 11, 2026 by hero_second_builder. Every figure is MEASURED by node on main `3aeefb12c` unless it says otherwise. No page was run, no picture drawn or opened, no paid call made, nothing published. Nothing was committed to any branch of the build; the probe file was written, run and deleted.

## 1. The water at the foot of the steps of the heart

On main `3aeefb12c`, through look's own functions (`wetRoomOf`, `roomPartsOf`, `waterDrawnOf`, `makeLook(...).surfaceOf`), with the heart's own drawing in each of its four states (as it starts, `heart.chamber`, `heart.altar`, `heart.freed`) and the eyes at three places of area 8 ([0, 0.6, -45], [0, 0.4, -40.25], [0, 0.6, -43.9]): twelve readings, all the same.

- Area 8 is wet by the built puddle: water at -0.99 over a bed at -1.0; the room's water holds `heart.puddle-in-front-of-the-altar` alone. Its row: built true, by "the water of a room". `surfaceOf` true.
- `heart.water-at-the-foot-of-the-steps`: built true, by null, why "the eyes stand in a room whose water does not hold it". `surfaceOf` false. The look names it among what it left out. So it has no surface of the look's; `hidesBuiltWater` (src/world/index.ts line 167) answers false for a row whose `by` is null, so the drawer's own flat shape of it stays (src/core/standins.ts, the clean view: `tint: waterGrey, flat: true, shown: true`).
- So today a visitor at the foot of the steps has a flat pale sheet there and no water. That is the one thing of mine on the way that a visitor cannot see.

On a trial merge of main with look's `agent/look-plain-water` `f0b2c249e` (merged without a commit in my clone, measured, then given up by `git merge --abort`; the clone is back at `3aeefb12c`, clean):

- `RoomWater.wearPlain` lays the plain tone on that sheet and on no other thing of the heart's 46, in each of the four states: colour 0.190, 0.135, 0.080 (`look.water.roomSiltColour`), roughness 0.95, metalness 0. The puddle is left to the room's water. All is put back after the sample.
- Look's cases and mine on that tree: 93 of 93 (`cannot-n4011/trial-merge-plain.log`), among them look's `tests/world/plain-water.test.ts` 4 of 4. tsc RC 0.
- UNKNOWN: whether that tone reads as water to an eye. It is the eye's, not mine to judge.

## 2. The two fallen heads of the causeway

MEASURED earlier (`fallen-n3925.md`, on main `84ce1ac3f`): the walk reads the layout's box, the picture draws the stone 1.4 to 1.8 m off it in plan. No step is hindered: both lie 5.2 m and more from the path. My case `tests/scenes/hero-fallen.test.ts` reads 14 of 14 on main `3aeefb12c` today. With the lead; nothing touched.

## 3. The bed beside the causeway

Drawn once from its made file, flagged a stand-in while its row reads so, no floor: `src/scenes/causeway/sample/bed.test.ts` 5 of 5 on main `3aeefb12c`. A visitor sees it; nothing of it is lacking by code. The row's word is the lead's; nothing was written for it.

## Not on the way

`agent/hero-sheets` `e10deab62` is not on main: four files under `kit/sheets/` (53 lines in, 21 out). They are papers, held on the lead's word; a visitor loses nothing by them.

## Raw logs

- `cannot-n4011/mine-on-main.log`: my cases, look's built-rooms case and the bed's case on main, 45 of 45.
- `cannot-n4011/trial-merge-plain.log`: the trial merge, 93 of 93. Its HEAD line reads `3aeefb12c` with 3 files not committed: those are the three files of `f0b2c249e`.
