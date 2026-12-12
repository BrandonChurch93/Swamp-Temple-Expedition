# The lantern's tin against T-B (the deputy's note n4372)

Written by the hands builder, Dec 12, 2026. Figures are MEASURED by code unless a line says STATED or UNKNOWN. No picture here carries a mark; nothing was drawn on any of them.

## What changed

Branch `agent/hands-tin`, head `c12c107c28f6b81f6500fa8c3604b63e07758f0f`: two commits of mine and the merge of main `1dff1468c`.

- `eef82523e`: `config/look.json`, the hands' own rows (`surfaces.wearByUnit.hands`): `hands-lantern-tin.sheetTint` [0.45, 0.55, 0.5] to [0.45, 0.55, 0.6]; `hands-rusted-tin.sheetTint` (the cap) [4, 3, 2.2] to [2.6, 3, 3.9]; a LOG line in each note. The new case, `tests/hands/tin-tint.test.mjs`.
- `a6dfd1505`: `hands-lantern-tin.sheetTint` [0.45, 0.55, 0.6] to [0.47, 0.53, 0.62], a second LOG line. After the first film still: the olive was gone, but green still led red on a third of the hood's points, since blue alone had been lifted.
- No sheet, no model file, no code and no other test changes.

The rows are look's. Look said yes to both steps: 12:25 AM MT for `eef82523e`, 12:47 AM MT for `a6dfd1505` (its mails are saved under `out/work/hands/`, `PEER-look-0028-n4372-yes.md` and `PEER-look-0049-n4372-yes-third.md`). Look measured the diff of the file and ran none of my stills.

## Where the green and the orange came from

- The tin's sheet (`public/models/hands/lantern-tin.colour.png`) holds no green point: its drawn places are a lilac grey with brown rust (mean in linear light 0.283, 0.233, 0.262; orange points 0.172, green 0).
- The tint of Dec 11, [0.45, 0.55, 0.5], made that sheet an even grey (0.128, 0.128, 0.131). The world's light among the leaves is warm and green, so an even grey was drawn olive.
- The cap's sheet (`rusted-tin.colour.png`) is plain dark grey. The tint of Dec 11, [4, 3, 2.2], leaned red and drew the cap tan.
- Both rows lean to the blue now, as the blade's row `machete-steel` does.

## The measure

Film stills of `hands.test`, 2720 by 1530, the same three cuts of the tin in each (the hood's drum, the tank, one tube) and the cap, beside the same parts of T-B (`references/approved/Swamp Temple Expedition - DS L1 - 2720x1530.png`). "Green points" and "orange points" are the shares of points with a strength of colour over 0.25 and a hue of 70 to 200 degrees (green) or under 45 and from 345 (orange). "Green leads red" is the share of points whose green is over their red by 3 of 255 or more. The cuts are in `tin.py.txt`, the reading in `hue.py.txt` and `measure.py.txt`; the table is `tin-final.md`, its numbers `tin-final.json`.

| still | part | mean of 255 | hue | strength | green points | orange points | green leads red |
|---|---|---|---|---|---|---|---|
| T-B | cap | 76, 75, 78 | 262 | 0.040 | 0.004 | 0.000 | 0.004 |
| T-B | hood | 94, 91, 87 | 32 | 0.072 | 0.000 | 0.055 | 0.005 |
| T-B | tank | 78, 74, 68 | 33 | 0.128 | 0.000 | 0.122 | 0.002 |
| T-B | tube | 86, 75, 67 | 26 | 0.230 | 0.000 | 0.394 | 0.001 |
| T-B | hood, tank and tube | 86, 80, 74 | 30 | 0.133 | 0.000 | 0.167 | 0.003 |
| before, main 06aac2f4f | cap | 79, 58, 34 | 32 | 0.568 | 0.000 | 0.997 | 0.000 |
| before, main 06aac2f4f | hood | 57, 57, 45 | 58 | 0.207 | 0.032 | 0.158 | 0.329 |
| before, main 06aac2f4f | tank | 59, 53, 39 | 40 | 0.334 | 0.001 | 0.488 | 0.035 |
| before, main 06aac2f4f | tube | 67, 62, 52 | 42 | 0.212 | 0.000 | 0.194 | 0.005 |
| before, main 06aac2f4f | hood, tank and tube | 60, 56, 44 | 43 | 0.275 | 0.009 | 0.342 | 0.105 |
| first after, eef82523e | cap | 59, 58, 54 | 44 | 0.085 | 0.000 | 0.289 | 0.523 |
| first after, eef82523e | hood | 57, 56, 52 | 54 | 0.086 | 0.000 | 0.119 | 0.329 |
| first after, eef82523e | tank | 59, 52, 45 | 33 | 0.247 | 0.000 | 0.415 | 0.036 |
| first after, eef82523e | tube | 67, 62, 60 | 19 | 0.096 | 0.000 | 0.077 | 0.005 |
| first after, eef82523e | hood, tank and tube | 60, 56, 50 | 34 | 0.173 | 0.000 | 0.269 | 0.105 |
| after, a6dfd1505 | cap | 59, 58, 54 | 44 | 0.085 | 0.000 | 0.289 | 0.523 |
| after, a6dfd1505 | hood | 59, 55, 53 | 19 | 0.089 | 0.000 | 0.137 | 0.042 |
| after, a6dfd1505 | tank | 61, 51, 46 | 23 | 0.248 | 0.000 | 0.423 | 0.005 |
| after, a6dfd1505 | tube | 68, 61, 62 | 352 | 0.113 | 0.000 | 0.076 | 0.000 |
| after, a6dfd1505 | hood, tank and tube | 62, 54, 51 | 19 | 0.175 | 0.000 | 0.278 | 0.014 |

The stills: before, main `06aac2f4f`, sha256 `6e1bf94921070515b5839d89e4c35ae91709378b58afe8a3df166fc79c48bbab`; after, `a6dfd1505`, sha256 `143299bd632ffc4746eca09137b86372efa854ed0bb7f836287659910f79355a`. They lie under `out/work/hands/n4372/` (git-ignored). Both are drawn before main was merged in, so that nothing but the tin differs between them.

Look's point on bright points (a tint over 1): in one cut of the cap and its rim, no point at 250 of 255 or over; the brightest is 144, before and after (`burnt.txt`).

## The pictures

- `lantern.pair-phone.png`, 1,170 across: top row before and after; bottom row T-B and after.
- `lantern.before-after.full.png`: the lantern's cut at the still's own size, before and after.

## What is left, by the same measure

- The tank: orange points 0.423 where T-B has 0.122 (before 0.488). The tin sheet's rust in patches lies on its dome, and the sun's warm light falls on it from above. The patches are the sheet's (layer "rust in patches" of `swatches.tin` in `pipeline/blender/hands/tools.json` on `agent/hands-bake`): a bake and a hand-in of the tools, not done here.
- The cap: grey now (59, 58, 54; T-B 76, 75, 78), but green leads red on 0.523 of its points, by a little (their median 53, 58, 57).
- The tin is darker than T-B's: 62, 54, 51 against 86, 80, 74. The value was not part of this mend.
- The tube leans a little to the red-violet (68, 61, 62; hue 352). T-B's tube is warm (86, 75, 67).
- The flame and the glass: left for a later mend, as the note says.

## Tests

- The new case, red on the numbers before (`hands-lantern-tin: sheetTint, blue over green: expected 0.5 to be greater than 0.55`), green on these: "leans to the blue against the warm green light of the world, in each row of its own that the hands wear over a colour sheet: of the three numbers of the row's sheetTint blue is the greatest and red the least, and blue is the greatest of the sheet's own mean colour under it".
- On the hand-in head `c12c107c2` (tree `3b196939a`), one call, rc 0, 114 s: 38 files, 377 cases: the hands' 34 quick files with `tests/world/look.test.ts` among them, the new file, and `tests/world/surfaces.test.ts`, `index.test.ts` and `wear.test.ts`. On `eef82523e` and on `a6dfd1505` before the merge: 38 files, 376 cases, rc 0 each.
- `npm run parts` rc 0 and `npm run parts -- --check` rc 0 after the merge; `parts/PARTS.json` not changed by them.
- The new file is in neither list of the deputy's (`tests/QUICK-SET.txt`, `tests/SLOW-SET.txt`).

## Disk (Rule 10)

Counted before each draw (`rule10.txt`). Least free on the work disk: 554 MB in the before draw, 531 in the first after, 559 in the second; the line is 500. The first start of the after still did not draw: my scratch script's own guard stood at 700 MB with 694 free; it was set to the count (670) and started again. Memory disk 2,465 MB throughout.

## Two lines that meet

- The builders' rule "Never change a file under ... `config/`" and the note n4372 "Where the number is a row of config/look.json it is look's: write your numbers on your branch and ask look for its yes in one mail". Taken as the note says; look was asked twice, since the first film still showed the first numbers were not enough.
- Main's own `src/scenes/boardwalk/models.test.ts` came in with the merge and holds one of the three barred words once in its new lines. It is not my file and is not changed.
