# Report 113: the built torrent of the escape, one more take (note n4411)

Written Dec 12, 2026, 2:29 AM MT (clock read at the writing), by hero_second_builder. Nothing here is marked built, complete or passed. The row is not turned by me. The deputy looks and scores; my own look below is a trial only.

## My read, first

I do not read this take lower than main's file on the three things asked (body and width, torn and crossing strands, a boil at the foot). I do not read it clearly higher either: the strands read as fronds or straw more than as water, and the boil reads as banks of sand. Two measures stand against it and are named below: the draw cost at the head, and the colour of the foot's corners.

## The hand-in

- Branch `agent/hero-escape-torrent-built`, head `44d7c0e862e71a733f2cab2aff674f4517a1523d`. Main `927cb45db57b86b549375a270a13b819ef56d738` is merged in (merge `e58fd9d01edcda01e968bfd7c7b8027c624f20da`, never rebased).
- Commits of this take over `b93475262`: `768970d2b` the take (body, torn strands, shreds, boil, lower tint); `e58fd9d01` the merge of main; `44d7c0e86` wider (fan, shreds' stray, higher humps).
- The made file: `torrents-through-the-side-walls-of-the-hall.glb`, in both sets. MEASURED at the head: full 6,453,888 bytes, sha256 `1cf3e08fb92543422b6623f88bc0418196cf42dbad577122356d02dabbf13b4c`; rough 2,558,504 bytes, sha256 `347688613f864c782247341226c54e0b58d2f3a25324e7c3d2cdeb17ad796915`. The bake run again at the head leaves the tree clean (`bake-44d7c0e86.log`).
- No stand-in flag: MEASURED, neither table (`public/models/escape/made/models.json`, `.../rough/models.json`) holds the words. The row `escape.torrents-through-the-side-walls-of-the-hall` in `src/scenes/escape/parts.json` still reads `stand-in`: it turns by the command and on the lead's yes, not by me.
- No kit sentence is bent and no test proves anything else than before: `tests/scenes/hero-escape-torrent-file.test.ts` is unchanged since `b93475262`; its line stands in `tests/QUICK-SET.txt`.
- By the same script: `pipeline/generated/escape/torrents.py` from `torrents.json` (numpy alone, no paid call).

## What a visitor gains

Against `b93475262`: a body behind the strands (the two sheets on the inmost arc run whole nearly to the floor); strands that stray across one another and of which two in five end in the air; a hundred and fifty thin shreds a wall flying on, off and beside the arcs; forty humps a wall at the foot, thrown outward over the floor; a browner colour.

## Measures (MEASURED unless marked)

Cases at the head: nine files, 114 of 114 (`cases-44d7c0e86.log`); the unit's own case 2 of 2 (`own-case-44d7c0e86.log`); tsc RC 0; parts check RC 0. Counts in the file: 12 sheets, 300 shreds, 80 humps; 127,058 triangles full, 47,220 rough; nearest to the way 0.471 m; top 2.993 m.

Width by bands of height, metres along the hall (`measure-44d7c0e86.txt`, `measure-e58fd9d01.txt`):

| wall, band | main's file | `e58fd9d01` | head `44d7c0e86` |
|---|---|---|---|
| left 0.0-0.3 | 3.74 | 5.17 | 5.67 |
| left 0.3-0.8 | 3.49 | 3.02 (narrower) | 5.02 |
| left 0.8-1.5 | 2.42 | 2.87 | 3.32 |
| left 1.5-2.2 | 2.30 | 2.52 | 2.83 |
| left 2.2-3.1 | 2.12 | 2.17 | 2.40 |
| right 0.0-0.3 | 3.84 | 3.94 | 4.27 |
| right 0.3-0.8 | 3.09 | 2.33 (narrower) | 3.57 |
| right 0.8-1.5 | 1.89 | 2.05 | 2.44 |
| right 1.5-2.2 | 1.74 | 1.95 | 2.24 |
| right 2.2-3.1 | 1.63 | 1.53 (narrower) | 1.71 |

Reach off the wall, the farthest point in each band: main's file 2.25, 2.25, 2.21, 1.82, 1.38 (left); the head 2.21, 2.14, 2.04, 1.80, 1.33 (left) and 2.23, 2.16, 2.02, 1.73, 1.31 (right; main's 2.25, 2.25, 2.23, 1.82, 1.39). So the head reaches 0.02 to 0.21 m less far. The sheets fall on the three arcs the cases hold to 0.12 m/s; main's file hangs further out at mid height than a fall on those arcs can. Reaching as far would change what the cases prove, so I did not.

Draw cost, `pageDrawSeconds` of `escape.test`, preview, 1280x720, nothing else running:

| head | seconds | against main |
|---|---|---|
| main `927cb45db` | 164.666 (one draw) | |
| `e58fd9d01` | 172.401, 170.257 (two draws, same bytes) | +4.7 %, +3.4 % |
| head `44d7c0e86` | 176.507 (one draw) | +7.2 % |

I have worked to a line of 5 % over main; I cannot cite where it is written (UNKNOWN whether it is a rule). The head is over it in its one draw.

Colour, mean over windows of the still (red green blue, red over blue):

| window | main | `e58fd9d01` | head |
|---|---|---|---|
| left fall (narrow) | 116 92 61, 1.88 | 101 84 56, 1.80 | 101 84 57, 1.79 |
| right fall (narrow) | 150 128 95, 1.58 | 146 125 92, 1.58 | 143 122 90, 1.60 |
| feet (narrow) | 145 124 95, 1.52 | 123 107 80, 1.53 | 129 112 84, 1.53 |
| foot corner left (wide) | 85 67 45, 1.90 | 70 56 36, 1.91 | 101 85 59, 1.70 |
| foot corner right (wide) | 116 97 70, 1.65 | 104 89 65, 1.59 | 132 114 82, 1.60 |

Read against each other: by the three narrow windows the head is no paler than main; by the two wide foot corners it is paler and greyer, because the higher humps stand before the dark wall there. `e58fd9d01` is not paler in any window.

## The two states, for the ruling

- Head `44d7c0e86`: at least main's width in every band; cost +7.2 %; foot corners paler.
- `e58fd9d01` under it: narrower than main in three bands; cost +3.4 to +4.7 %; no window paler.
- A mend I can make on a word, by numbers alone: the humps' tint and open mask lower (browner, darker), fewer humps for the cost. Not made: one take was asked.

## Pictures (unmarked, 640 wide each half)

- `escape-test.main-927cb45db-beside-take-44d7c0e86.640.jpg`
- `escape-test.take-44d7c0e86-beside-S13.640.jpg`
- `escape-test.take-44d7c0e86-beside-S14.640.jpg`
- Also, for the second state: `escape-test.main-927cb45db-beside-take-e58fd9d01.640.jpg`

## My look (a trial only; the deputy scores)

- Body and width: fuller than main's file; a brown body shows behind the strands.
- Strands: broken, of unlike lengths, crossing; no longer whole from lip to floor. They read as fronds or straw, and near the left lip a few thick ropes curl.
- Foot: humps thrown outward over the floor; they read as smooth banks, not as churn, and there is no spray.
- Against S13: nearer in outline (a burst mass, wide at the foot); far from it in matter (S13 is foam and spray, this is strands and banks).

## Trials on the way (kept under `out/work/escape-torrent-file/`, not pushed)

trial4 (240 thick shreds, 28 high humps: read as icicles and rocks, cost 173.929); trial5 (thin shreds, low humps, body sheets: foot read as claws, 167.871); trial6 (strays grow down the fall, rounder humps, 170.875).

## Not run by me

The quick list whole; `tests/core/page.test.mjs`.

## Named again for whoever merges

`pipeline/blender/escape/RECIPE.md` asks that the glb keep the bytes of `agent/scenes-far-s13`: that no longer holds with this file. The `stone.torrents` keys in `models.json` differ from the stand-in's (no code or case reads the old ones).
