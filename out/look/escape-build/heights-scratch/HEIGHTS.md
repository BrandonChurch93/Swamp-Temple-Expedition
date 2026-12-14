# The Escape's hall from a pulled-back scratch camera: the heights of the two bursts

Builder: escape_light_builder. Made 6:10 PM to 6:27 PM MT, Dec 13, 2026, on the deputy's notes n4839 and n4841 (the lead's ruling FF4). Scratch: a trial that never lands. Nothing here is a score. Nothing is drawn on any picture.

## The stills

All preview tier, 1280x720, seed 1936, preset escape, tick 900, tree clean, each with its draw record unedited.

| file | bytes | record bytes | commit | view |
|---|---|---|---|---|
| scratch-escape.heights.png | 1,361,249 | 56,363 | 64bc5881f (trial) | escape.heights, the scratch camera |
| scratch-escape.heights-ids.png | 39,353 | 56,363 | 64bc5881f (trial) | the same camera, `--diagnostic ids` (each part one flat colour, drawn by code from the scene; for measuring) |
| main-escape.walker.png | 1,268,417 | 57,207 | bd5306b05 (main) | escape.walker |
| main-escape.test.png | 1,349,120 | 56,401 | bd5306b05 (main) | escape.test, its judged tick |

## The camera, in numbers

- Place 0.14, 2.1, -13.35 (x, y up, z), in metres, in the frame of world/layout.json. It looks at -0.048, 2.1, -18.346.
- Heading 2.15 degrees to the left of straight down the hall (the judged camera's own heading in plan). Pitch 0 (level). Height of view 58.84 degrees (the judged camera's own). No roll.
- Against escape.test's camera (0.075, 0.275, -15.086; pitch 14.25 up; 58.84): pulled back 1.74 m in plan along its own heading, to 0.35 m from the entry wall's face; raised 1.825 m; levelled. The lens is not changed.

## The exact change (trial commit 64bc5881f, one commit on main bd5306b05; remote branch agent/escape-light-trial-heights-never-lands)

- `config/showcase.json`: one new view, `escape.heights` (unit, camera words, beside and state copied from escape.test), with a key `scratchCamera` { p, lookAt, vfovDeg, lightAsView: "escape.test" }. 26 lines added, none changed.
- `src/build/view-cameras.ts`: a view's `scratchCamera` stands in place of the layout's camera for that view alone; and the walker whose carried light lights the still stands where he stands for escape.test. 14 lines added, 1 changed.
- MEASURED: the record's place of the carried light is the same three numbers as in main's escape.test record (-0.12486, 0.72371, -15.07849). `tsc` rc 0 on the trial. No test was edited and no test file was run on the trial but a scratch print, removed after.
- NOT CHECKED: whether anything else of the page reads the camera's place (which models are loaded, the air's march) differently at this place; the record names 2,062 draw calls against 2,034 in main's escape.test.

## MEASURED heights, in metres (by code, from the state and the files at bd5306b05)

- The water's sheet at tick 900: y 0.197 (the hall's floor is y 0). The temple is not down at this tick (the torrents' pose is 0, 0, 0).
- The top of each burst: y 2.993 left, 2.992 right: the highest point of the made file, at the wall (x 2.54 to 2.70 from the hall's middle; z -18.59 to -18.11 left, -18.08 to -18.04 right). The flying water is born in the same lip (y 2.48 to 2.99) and leaves level, so it stands no higher.
- Where the side wall meets the vault: y 4.0 in world/layout.json (the foot of "Stepped vault, course 1", at the wall's face x 2.5); in the built files 4.015 left and 4.009 right at that depth, the wall's face at 2.47.
- So each burst's top stands 1.01 m under that line and 2.80 m over the water: 0.735 of the way up from the water to the foot of the vault.

## MEASURED rows in the scratch frame (1280x720, row 0 at the top)

By sums: the points above put through the record's camera. By ids: read from the ids still, the torrents' part's top pixel in a column; a pixel of vault course 1 with a pixel of the wall under it; a pixel of the wall with a pixel of the water under it (a straight line through all such pairs of a side, read at the column).

| | column | burst top, sums | burst top, ids | wall meets vault, sums (layout / built files) | wall meets vault, ids | water at the wall, sums | water at the wall, ids |
|---|---|---|---|---|---|---|---|
| left, where the file is highest (z -18.35) | 333 | 248 | 248 | 122 / 117 | 113 (pairs at 104 to 108) | 598 | 599 |
| left, the lip's near end (z -17.55) | 271 | 227 | 233 at col 275 to 285 | 77 / 72 | 67 (pairs at 62 to 75) | 643 | 641 by the line; no pair there |
| left, the lip's far end (z -19.05) | 373 | 262 | 249 | 151 / 146 | 143 (pairs at 140 to 143) | 570 | 568 by the line; no pair there |
| right, where the file is highest (z -18.06) | 991 | 237 | 232 | 97 / 93 | 90 (pairs at 72 to 96) | 623 | 622 |
| right, the lip's near end (z -17.55) | 1031 | 221 | 227 at col 1022 to 1038; roots hang before it | 65 / 60 | 58 (pairs at 67 to 68) | 656 | 652 by the line (pairs at 660 to 662) |
| right, the lip's far end (z -18.56) | 959 | 249 | 239 | 123 / 119 | 116 (pairs at 108 to 123) | 597 | 594 (pairs at 585 to 597) |

The topmost row of each burst anywhere in the frame, by ids: left 233, right 227 (the near end of each lip, which stands nearer the camera).

## The kit's own views, by sums from their records' cameras

- main's escape.walker (0.075, 1.65, -15.086, level, 43.0 degrees): the line where the wall meets the vault at the bursts' depth is over the frame's top for both bursts at every depth of the lips (rows -169 to -546). The right burst's top at the wall is out of the frame (right of column 1280). The left burst's top is in the frame only at the lip's far end (col 94, row 57). The water at the wall is in the frame only there (col 94, row 687).
- main's escape.test: the wall meets the vault in the frame only at the left lip's far end (row 16); both bursts' tops at their near ends are over the frame's top.

## BELIEF, not measured

- That the picture reads as the sums say: I looked at the scratch still once, unmarked. Both bursts' tops, the stepped vault over them and the water under them are in it; hanging roots stand before parts of the left wall and before the right lip's near end.
- That the 4 to 9 rows between the sums and the ids at the vault's foot are the stones' relief in the built files.
