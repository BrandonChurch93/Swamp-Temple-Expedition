# The held flame's pale middle (the deputy's n4421, point 2)

Written 2:48 AM MT, Dec 12, 2026 (the time from the clock). Nothing here is called finished; the deputy looks and scores.

**It waits on its branch: with the key set in a row, three cases of look's own tests go red (below). They are not the hands' files; the hands did not touch them.**

## Heads

- `agent/hands-flame` `beda985f0e865d2eba2c9b6fe117306b0d25e7e1`: the merge of main `0b1baf1ec424eef4c1cb5ad9ad8b0621ea4ae7fd` (`953922783`, no conflict), then one commit: the key and the case.
- Against main: `config/look.json` +70/-0 (the flame's own row with `glowCore01` 0.12 and its note, its line of wear), `tests/hands/flame-row.test.mjs` (two cases), one line of `tests/QUICK-SET.txt`.
- The row's `colour`, `darkColour` and `glow` are as look said yes to at 1:24 AM; the key is set in that row alone.

## MEASURED

The flame's points (red at 225 or more, red the strongest) in the cut of the phone's preview still 1360 x 765 (335,525,390,585); T-B cut (1290,820,1440,990). Script `t421-flame.py.txt`, numbers `flame.txt`.

| | mean | blue over red at the 10th, 50th, 90th of a hundred | pale share (blue over red 0.75 or more) |
|---|---|---|---|
| T-B | 249, 212, 154 | 0.24, 0.55, 1.0 | 0.372 |
| before (merged, key unset) | 241, 204, 159 | 0.6, 0.67, 0.68 | 0 |
| trial, key 0.15 | 241, 210, 178 | 0.63, 0.76, 0.8 | 0.532 |
| after, key 0.12 | 241, 209, 175 | 0.63, 0.74, 0.78 | 0.444 |

- The before and the after still differ in 338 points, all in the flame (box 352,544 to 375,570).
- The after still was drawn on the tree of the head but for one number in the key's note (the measure itself, written after the draw).
- What the key cannot give: T-B's edge is a deep orange (blue over red 0.24) and its middle white (1.0). Ours runs from 0.63 to 0.78: the edge is the row's colour as it stood, and a larger key turns more of the flame pale before the middle goes white (0.15 already gave a pale share of 0.532 against 0.372). A deeper edge would be the row's colour and glow, which are look's yes and were not touched.

## Tests on the head

- `npx tsc --noEmit` rc 0; `npm run parts` rc 0 and `npm run parts -- --check` rc 0, the tree clean after both (`steps.log`).
- The hands' quick files with `tests/world/glow-core.test.ts`: 40 files, 384 cases: 382 green, 2 red (`quick-red.txt`).
- The 16 test files that compile a surface's shader by hand (`world-files.txt`): 208 cases, 205 green, 3 red (`world-red.txt`):
  1. `tests/world/index.test.ts`, "lay the grain of a carried or bent shape...": for every carried row it expects the program's key `look-surface-tangent-own`; the flame's row now gives `look-surface-tangent-own-glowcore`.
  2. `tests/world/surfaces.test.ts`, "the rim of sunlight": it compiles every row over a short shader text of its own that holds no `#include <emissivemap_fragment>`; the key's laying throws ("finds the line ... 0 times").
  3. `tests/world/maps.test.ts`, "the colour of a surface under a height sheet": the same throw, from its own short shader text.
- All three go over every row of the look file and were written while no row held the key. Whether other files of the whole quick set do the same is UNKNOWN: the whole set was not run.
- The hands' own cases are green, the new one among them.

## Pictures (unmarked)

- `flame.pair-phone.png`: the held lantern at the phone's size, top row before beside after, bottom row after beside T-B.
- `flame.pair-close.png`: the flame close, the same rows.

## Disk (rule 10)

`rule10.txt`. Work disk 610 MB before, 596 after; memory disk unchanged. Three preview draws, two test runs. Nothing removed.
