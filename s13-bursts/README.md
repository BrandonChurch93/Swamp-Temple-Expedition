# S13's two bursts on the hall's side walls: sums (the deputy's note n4808, Dec 13, 2026)

Room waters builder, Dec 13, 2026, 5:03 PM MST. Sums only. No picture and no sheet was opened; nothing drawn, built or
changed. Script: `bursts.py`; its whole output: `output.txt`. Run as
`python3 bursts.py world/layout.json config/showcase.json`, both files as main bd5306b05 holds them
(`git show origin/main:...`).

Marks: MEASURED = read from a file or printed by code; DEDUCED = worked out by the script from measured numbers;
ESTIMATE = a size read off a picture by someone (the reader's boxes; the layout's wall boxes carry the layout's own
basis "ESTIMATED"; the camera is a fit).

## What was taken

- Camera (MEASURED, world/layout.json, area 9, cameras, "SR3 13 Escape Inside"): p (0.075, 0.275, -15.086), look_at
  (-0.107, 1.506, -19.928), vfov 58.84 degrees, picture 2720 x 1530. It is the solved camera of picture 07; the
  layout says S13's right wall sits 12 px across from where 07 has it (match score 0.62), and 07's fit is mean 24 px,
  worst 47.4 px of 2720 (1.74 percent).
- Built (DEDUCED): ahead = unit(look_at - p); up vector +y (the layout's "up"), no roll; right = ahead x up; aspect
  2720 / 1530 = 1.77778, the same as the panel's 1280 / 720, so the panel is the whole picture scaled by 0.47059. The
  same sums as `inPicture` in tests/creatures/alligator-marks.test.ts. Check: look_at falls at (640.0, 360.0).
- Wall faces (DEDUCED from the layout's boxes of area 6): "Left wall" centre x -2.9, size 0.8: inner face x -2.5.
  "Right wall, lower" centre x 2.9, size 0.8: inner face x +2.5 (to 4.9 m up). Floor y 0. The piers stand 0.3 m proud
  (to x -2.2 / +2.2) at z -15, -19.5, -24, and the vault's first course begins 4.0 m up.
- The config's lips lie in another plane (MEASURED): x -2.7 and +2.7, 0.2 m behind those faces. Table B of the output
  gives the boxes on those planes too.

## The answer (DEDUCED; the boxes are the reader's ESTIMATE)

| corner | panel px | left wall x -2.5: m up, z | panel px | right wall x +2.5: m up, z |
|---|---|---|---|---|
| top, outer | (150, 190) | 1.90, -17.90 | (1180, 190) | 1.78, -17.88 |
| top, inner | (300, 190) | 2.57, -19.10 | (1050, 190) | 2.29, -18.78 |
| bottom, outer | (150, 330) | 1.21, -18.06 | (1180, 330) | 1.15, -18.05 |
| bottom, inner | (300, 330) | 1.60, -19.33 | (1050, 330) | 1.44, -19.01 |
| middle | (225, 260) | 1.77, -18.49 | (1115, 260) | 1.64, -18.36 |

On the lips' planes (x -2.7 / +2.7) the same corners lie 0.07 to 0.18 m higher and 0.21 to 0.33 m further in.
Two rays of the left box (its inner corners) meet "Square pier, left 2" (z -19.9 to -19.1) at or before the wall.

## How far it moves (DEDUCED)

- One panel px down: 0.0045 to 0.007 m of height; one px across: 0.005 to 0.012 m along z (the greater at the inner corners, further off).
- The box 20 px off (any way): up by 0.12 to 0.28 m, z by 0.12 to 0.29 m.
- The camera's fit 47.4 px off: that is of the whole picture, so 22.3 px of the panel: up by 0.13 to 0.32 m, z by 0.14 to 0.32 m. Taken as 47 px of the panel: up by 0.27 to 0.73 m, z by 0.28 to 0.74 m.
- Both at once (42.3 px): up by 0.24 to 0.64 m, z by 0.25 to 0.65 m.
- Water in the air: the camera stands 0.275 m over the floor and every ray rises. A burst seen nearer the middle of the hall than the wall lies lower than the wall figure: the boxes' middles at x -1.5 / +1.5 are 1.19 and 1.08 m up, z -17.2 and -17.0.

## The config's lips in the panel (lips MEASURED from config/showcase.json; pixels DEDUCED)

| lip | corner | world | panel x, y |
|---|---|---|---|
| left (2.480 to 2.993 m up, z -19.05 to -17.546) | far, top | (-2.7, 2.993, -19.05) | 276.6, 133.8 |
| | far, foot | (-2.7, 2.48, -19.05) | 266.3, 198.2 |
| | near, top | (-2.7, 2.993, -17.546) | 97.2, -45.6 (above the panel) |
| | near, foot | (-2.7, 2.48, -17.546) | 74.6, 42.3 |
| | middle | | 196.5, 97.5 |
| right (2.483 to 2.992 m up, z -18.562 to -17.55) | far, top | (2.7, 2.992, -18.562) | 1086.2, 68.0 |
| | far, foot | (2.7, 2.483, -18.562) | 1100.8, 140.9 |
| | near, top | (2.7, 2.992, -17.55) | 1225.7, -82.4 (above the panel) |
| | near, foot | (2.7, 2.483, -17.55) | 1251.6, 9.1 |
| | middle | | 1155.4, 43.4 |

The lips' middles lie 162 px (left) and 217 px (right) above the middles of the reader's boxes, and 28 px left and
40 px right of them. On the walls the boxes' middles are 1.77 and 1.64 m up; the lips' middles are 2.74 m up.
