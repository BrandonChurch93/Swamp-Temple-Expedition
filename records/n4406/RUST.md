# The lantern's tank: thinner rust (the deputy's n4406, point 3)

Written 2:16 AM MT, Dec 12, 2026. Nothing here is called finished; the deputy looks and scores.

## Heads

- `agent/hands-rust` `b7f7b40b2754cdcea3855ebc4f258da82c6fd148`, cut from main `927cb45db57b86b549375a270a13b819ef56d738`, two commits: `43675cb6d` (the sheet and its records) and `b7f7b40b2` (the rows that name the bake, `parts/PARTS.json` by `npm run parts`, one line in the hands' report).
- The bake's scripts: `agent/hands-bake` `cfe4d0e16ee9952aa5d4a5b618a2a3f9070025a0` (one file: `pipeline/blender/hands/tools.json`, +102/-7).
- Against main, six files: `public/models/hands/lantern-tin.colour.png` (813,855 to 807,244 bytes), `public/models/hands/models.json`, `src/hands/model.json`, `src/hands/parts.json`, `src/hands/REPORT.md`, `parts/PARTS.json`. No kit sentence bent, no test changed, no number of look's.

## What changed in the tin's wear (`swatches.tin.wear`)

- The broad rust patches, the creases' rust and the pressed edges' rust now begin above the tank (a band from 0.2 to 0.24 of the lantern's height, never out again).
- On the tank instead: small crisp flakes (60 per metre, from 0.66 to 0.69), and a thinner copy of the creases' rust (from 0.72 to 0.9) and of the edges' rust (from 0.7 to 0.84).
- The shoulder's band from 0.56/0.72 to 0.68/0.76; the foot seam's band from 0.42/0.62 to 0.6/0.72.
- Each changed layer carries a dated `note406` with what stood before. Script: `t406-edit.py.txt`.

## MEASURED

The tank's cut, read by code (`t406-tank.py.txt`, numbers in `tank.txt`): the phone's preview still 1360 x 765, cut (340,630,455,720); T-B cut (1150,1230,1600,1350).

| | orange share | grey share | mean | median strength |
|---|---|---|---|---|
| T-B | 0.122 | 0.878 | 78, 74, 68 | 0.108 |
| before, main 927cb45db | 0.407 | 0.592 | 57, 49, 44 | 0.19 |
| first take k168t (trial) | 0.286 | 0.713 | 59, 52, 47 | 0.142 |
| after, take k169t | 0.15 | 0.849 | 60, 54, 51 | 0.119 |

- The rest of the lantern stands (`rest.txt`): hood orange 0.129 before and after, cap 0.278 and 0.278, tube 0.037 and 0.037. Between the before and the after still 13,598 points differ; 6 of them lie above the tank, by 1 at most.
- The take beside what main serves (`bake-k168t.compare.txt`, the first take): the three model files the same bytes, six sheets the same point for point, only the tin's sheet differs. For k169t the record says the same: in `src/hands/model.json` only the tin sheet's bytes and sum and the commit change.
- The after still was drawn on `43675cb6d`; `b7f7b40b2` after it changes no drawn byte. The trial still of k169t and the after still differ in 0 points.
- Tests on `b7f7b40b2`: `npx tsc --noEmit` rc 0; `npm run parts` rc 0 and `npm run parts -- --check` rc 0, the tree clean after both; the hands' 38 quick files, 377 cases, green in 114 s (`quick-disk.log`, `quick-files.txt`). The first run on `43675cb6d` had one red case, `src/hands/draw.test.ts`: the rows of `src/hands/parts.json` named the old bake; mended in `b7f7b40b2` (`quick-first-disk.log`).
- The hooks, the disc and the idol were handed in again from take k167 (bake `06c2db59`) so `tools.more` stands in the record; none of their bytes changed.

## Pictures (unmarked)

- `rust.pair-phone.png`: top row before beside after; bottom row after beside T-B.
- `rust.pair-tank.png`: the tank close, the same rows.

## Left, as measured

- The tank is still darker than T-B (mean 60, 54, 51 against 78, 74, 68): the scene's light, as with the glass.
- Orange 0.15 against 0.122: a little rust more along the beads than T-B has.
- The tube has less rust than T-B (0.076 against 0.394, MEASURED in the film still of n4372; `records/n4372/TIN.md`), the cap a slight green lead: not touched here.

## Disk (rule 10)

`rule10.txt`. Work disk 636 MB free before, 617 after; memory disk 2,465 before, 2,450 after (two takes of 8 MB, k168t and k169t, under `/dev/shm/hands-bake-wt/out/work/hands-bake/`). Four preview draws, two bakes, two test runs. Nothing removed.
