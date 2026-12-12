# The tubes' rust: finer flakes and thin runs along the edges (written 5:11 AM MT, Dec 12)

From the queue, by the deputy's look at the tube that landed as batch 173: "blotches of one size; T-B's are finer, with thin runs along the edges." In the sheet alone. Not looked at by the deputy when written; no score is mine.

## Heads

- `agent/hands-flakes` `f58dd410e5c120a5c2746a813208a7240595878a`: one commit on `agent/hands-lid` `9e42910b5` (the lid's mend merged with main `fb5b11846`): the same file of numbers (`tools.json`) and the same records carry both, so the flakes stand on the lid's branch.
- Against the lid's head: `public/models/hands/lantern-tin.colour.png` (823,984 to 827,215 bytes), `public/models/hands/models.json`, `src/hands/model.json`, `src/hands/parts.json`, `src/hands/REPORT.md`, `parts/PARTS.json` (by `npm run parts`).
- Bake: `agent/hands-bake` `c95b1038` (one commit on `fb7e636b`: `pipeline/blender/hands/tools.json`, +42/-4).

## What changed (the tin's wear in tools.json)

- The flakes' layer ("rust flakes on the tubes"): 240 a metre, detail 9, from 0.6 to 0.63. Before: 100, 8, from 0.53 to 0.58 (kept in the layer as `was463`).
- One new layer after it, in the tubes' band alone (`band01` 0.26, 0.3, 0.7, 0.74): colour 0.24, 0.1, 0.04; 320 a metre, detail 7; drawn out along the length (`stretch` 1, 1, 0.04); from 0.61 to 0.64; gathered on the ridges (`edge` 0.56, 0.62, 0.16); not on the worn metal.
- No shape changed: `lantern.glb` is the served file byte for byte.

## MEASURED (phone's preview still 1360 x 765, the tube's cut 422,395,440,620; T-B's cut 1615,375,1675,900; `flakes.txt`, script `t463-blob.py.txt`)

Before = the lid's head `9e42910b5` (`trial-l463`), after = `f58dd410e`'s tree (`trial-f184`). Sizes in tube widths.

| | orange share | blobs | side of a blob at the 10th, 50th, 90th of a hundred | blobs three times as tall as wide |
|---|---|---|---|---|
| before | 0.235 | 26 | 0.087, 0.283, 0.524 | 5 (0.19) |
| after | 0.155 | 38 | 0.091, 0.167, 0.326 | 15 (0.39) |
| T-B | 0.394 | 6 | 0.104, 0.170, 1.005 | 1 (0.17) |

- T-B's row does not compare well: its cut holds the orange gleam of the light low on the tube, which the count takes as one large blob; the deputy's eye, not this row, is the measure there.
- The orange share goes down (0.235 to 0.155). The tube's hand-in raised it toward T-B's 0.394 by this same count; most of T-B's share is that gleam, not rust. Named so that it is not settled silently.
- Hood, lid and tank cuts unchanged: orange 0.105, 0.261, 0.15 and the same means before and after.
- All 4,619 dots of the still that changed by more than 6 lie in (286,390,475,607): the two tubes.
- Two tries before it, not handed in: `f182` (the runs over nearly the whole tube, orange 0.565), `f183` (runs too faint, orange 0.114).

## Two lines against each other, again

The lid's record named it: a bake of one head twice does not always give the same `lantern.glb` (one tangent number). Here: the take handed in is k184, baked from the tree that became `c95b1038` (`tools.json` byte for byte the same, committed after the bake); its `lantern.glb` is the served one. Three bakes of the head itself (k185, k186, k187) gave the same two sheets as k184 byte for byte and a `lantern.glb` that differs from the served one. I handed in k184 and baked no more (memory disk 2,306 MB, line 2,000).

## Checks

tsc rc 0; `npm run parts` rc 0; `npm run parts -- --check` rc 0, and rc 0 again on the commit; quick set 38 files, 378 tests passed (110 s). `src/walk/person-coarse.test.ts` not run alone: the head touches the hands' sheet and records only.

## Pictures (unmarked)

- `flakes.pair-phone.png`: the lantern's cut of the phone's still (215,270,506,765), before | after.
- `flakes.pair-close.png`: the tube close (380,380,480,640), before | after | T-B (1480,300,1813,1167).

## Still seen by me

The runs lie on the tubes' faces as well as on their rims; T-B's sit tighter to the rims. The flakes are still more even in size than T-B's.
