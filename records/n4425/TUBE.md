# The lantern's tubes: rust flakes (the deputy's n4425, point 2)

Written 3:00 AM MT, Dec 12, 2026 (the time from the clock). Nothing here is called finished; the deputy looks and scores.

## Heads

- `agent/hands-tube` `5e23ab77dbda9a730b665d888d28244b8523e840`: one commit on `agent/hands-rust` `b7f7b40b2754cdcea3855ebc4f258da82c6fd148` (the tank's rust, in trial g164, not on main when this was cut): the same sheet carries both, so the tube stands on the tank's branch.
- The bake's scripts: `agent/hands-bake` `de1ae9207614c2b965ee7bb43cf63db5aa62f73c` (one file, `pipeline/blender/hands/tools.json`, +21/-0).
- Against `agent/hands-rust`, six files: the tin's sheet (807,244 to 820,590 bytes), `public/models/hands/models.json`, `src/hands/model.json`, `src/hands/parts.json`, `src/hands/REPORT.md`, `parts/PARTS.json` (by `npm run parts`). No kit sentence bent, no test changed, no number of look's.

## What changed

One new layer of the tin's wear, "rust flakes on the tubes": colour 0.3, 0.13, 0.05; 100 per metre; from 0.53 to 0.58; in a band of the lantern's height from 0.26/0.3 to 0.7/0.74 (between the tank's top and the hood). No other layer changes. Script `t425-edit.py.txt`, step 3.

## MEASURED

Cuts of the phone's preview still 1360 x 765 and T-B's own cuts, by code (`t425-parts.py.txt`, numbers `parts.txt`), orange share:

| | tube | hood | cap | tank |
|---|---|---|---|---|
| T-B | 0.394 | 0.055 | 0 | 0.122 |
| before (the tank's after still) | 0.037 | 0.129 | 0.278 | 0.15 |
| first take k170t (trial) | 0.133 | 0.129 | 0.278 | 0.15 |
| after, take k171t | 0.235 | 0.129 | 0.278 | 0.15 |

- Part of T-B's 0.394 is the flame's warm light on the tube, not rust (seen in the close pair); the take was not pushed further.
- Between the before and the after still 7,252 points differ: 7,236 in the rows of the tubes, 10 above and 6 below, by 1 at most (`rest.txt`).
- The after still is the trial still of k171t: the sheet laid for the trial and the sheet handed in are the same bytes, and the head changes no other drawn byte. The before still is `out/work/hands/n4406/trial-after.png`.
- The take beside what the branch served (`bake-k170t.compare.txt`): six sheets the same point for point, the machete's and the sheath's files the same bytes, the tin's sheet differs. **The take's own `lantern.glb` has the same length and differs from the served file in 2 bytes of one number of its tangents (`glb-k170t.txt`), the same 2 bytes in k170t and k171t; cause UNKNOWN. The served file was kept and only the sheet handed in, so the record's sum for `lantern.glb` is the served file's and a bake at `de1ae920` gives the other 2 bytes.**
- Tests on the head: `npx tsc --noEmit` rc 0; `npm run parts` rc 0 and `npm run parts -- --check` rc 0, the tree clean after both; the hands' 38 quick files, 377 cases, green in 111 s.

## Pictures (unmarked)

- `tube.pair-phone.png`: top row before beside after; bottom row after beside T-B.
- `tube.pair-close.png`: the tube close, the same rows.

## Disk (rule 10)

`rule10.txt`. Work disk 596 MB before, 582 after; memory disk 2,450 before, 2427 after (takes k170t, k171t and the hand-in's copy k171t-in, 8 MB each). Two bakes, two preview draws, one test run. My trial script's own margin of 600 MB refused the first draw; the rule's line is 500 and the margin now stands at 520. Nothing removed.
