# The flooded room beside S09: the carved heads' own stone (a trial)

Written by the look's builder, Dec 12, 2026, 2:35 AM MT. Branch `agent/look-flooded-heads`. A stand-in: nothing
here says how the heads read. The helper looks and scores.

## One standing test line is changed, and waits on the lead's ruling

`tests/world/flooded-walls.test.ts`, the line that pins the table `surfaces.wearByUnit.flooded`:

    before: expect(look.surfaces.wearByUnit[UNIT]).toEqual({ [SHARED]: OWN });
    after:  expect(look.surfaces.wearByUnit[UNIT]).toEqual({ [SHARED]: OWN, 'causeway-head-stone-pitted-with-lichen': 'flooded-head-stone' });

It pins the whole table as before, with two entries where it had one. The helper asked the lead (ASK 67, note
n4414). Until the answer the branch waits and enters no trial.

A way that leaves the line true as written was looked for (n4414, point 2). STATED: the room's heads' files name a
row that the causeway's eighteen files wear too, so the swap has to be by unit; the one table that swaps a row by
unit is the one the line pins. The only other way seen is a second table that does the same work under another
name. That was not taken: it leaves the line's letter and goes round what it pins.

## The fault

The helper's notes n4400, point 4, and n4414, point 2. The room's carved heads stood olive and dim under a full
coat of moss and lichen; S09's are pale grey stone with pale specks and moss in streaks down the face. Nearer
faults were named first and are not mine by n4328: the net of light on the roof, the water, the shaft.

## The mend, in config/look.json alone

- `surfaces.byName.flooded-head-stone`: a copy of `causeway-head-stone-pitted-with-lichen` as it stood on main
  927cb45db, with four numbers changed, each with a LOG line in its Note:

  | number | the causeway's row | the room's own row |
  | --- | --- | --- |
  | colour | [0.085, 0.105, 0.11] | [0.26, 0.255, 0.25] |
  | darkColour | [0.024, 0.03, 0.032] | [0.06, 0.059, 0.056] |
  | moss01 | 0.8 | 0.36 |
  | mossMaskTimes | 3 | 2 |

- `surfaces.wearByUnit.flooded`: a second entry, `causeway-head-stone-pitted-with-lichen` wears `flooded-head-stone`.
- `surfaces.mossRunsByName.flooded-head-stone`: run01 0.6, runAcrossM 0.03, runDownM 0.6.

No code line changed. The causeway's row is not changed. No water value, no light, no air, nothing of the shaft, of
the roof or of the heart.

## MEASURED

View flooded.test, preview tier (4 samples a pixel), 2720 by 1530; the mean of a box as stored, by
`out/work/flooded/mean.py`. Boxes as shares of the picture: the near head ours 0.845 0.27 0.90 0.42, S09's
0.85 0.37 0.93 0.55; the back middle head ours 0.485 0.45 0.52 0.55, S09's 0.495 0.44 0.53 0.54.

| trial | numbers (colour; moss01; runs) | the near head | the back middle head |
| --- | --- | --- | --- |
| main 927cb45db | the causeway's row | 50, 49, 34 | 50, 51, 41 |
| 1 | [0.32, 0.3, 0.265], lichen01 0.6; 0.3; 0.5 / 0.02 / 0.25 | 113, 98, 73 | 98, 88, 69 |
| 2 | [0.26, 0.255, 0.25]; 0.45; 0.8 / 0.02 / 0.3 | 95, 84, 64 | 83, 77, 61 |
| 3, the take | [0.26, 0.255, 0.25]; 0.36; 0.6 / 0.03 / 0.6 | 101, 89, 69 | 90, 83, 68 |
| S09 | | 65, 62, 55 | 112, 105, 91 |

What I saw, with no score: trial 1 read as chalk, with next to no moss; trial 2 as a rain of short green dashes;
trial 3 as grey stone with patches of moss and a few runs. In the take the near head stands paler than the
picture's and the back heads darker: the light of the room falls the other way round from S09's, and the light is
not touched here. The take's stone is warmer than S09's under the room's gold light (blue the lowest share).

## What was run

On the head named in the hand-in: `npx tsc --noEmit -p .`, `node tools/parts.mjs --check`, and the files of
tests/world one by one; the raw logs lie beside this paper.

## Pictures (on the work disk; none in git)

- `out/work/flooded/heads.main-beside-take.png`, 1878 by 525, each side 933 by 525: main left, the take right.
- `out/work/flooded/heads.take-beside-S09.png`, 1878 by 525, each side 933 by 525: the take left, S09 right.
- The stills at full size: `out/work/flooded/heads-main.png`, `heads-t1.png`, `heads-t2.png`, `heads-t3.png`.

The stills were taken on main 927cb45db with the mend laid on it; the head handed in has main 0b1baf1ec merged in
after them, and no still was taken at the merged head. Both sides of each pair are at preview tier or the picture itself; a film-tier still (about 31 minutes each) on the
helper's word. Nothing is drawn on any of them.

## Disk

The least free reached on the work disk: 1,370 MB, during the third build, as counted. One step ran that was not
meant: the second trial's first start built main's look file, because the edit had stopped on an unchanged number;
it was stopped before a still was taken and started again (about 90 seconds; its own least figure was not read,
UNKNOWN; the builds before and after it reached 1,380 and 1,374 MB).

## Laid again in two commits (2:49 AM MT, Dec 12, 2026)

The lead's ruling of ASK 67 (the helper's note n4427): "yes, on terms. The line pins exactly two entries by name,
the old one unchanged. No count-only check. One commit by itself, named in the landing line; mail me its id and I
read the diff." On the first branch the line's change shared the commit d8af9a049 with the rest. The same work is
laid again on a new branch from main 0b1baf1ec, `agent/look-flooded-heads-2`; the first branch stays as it is.

- 7a8e571a9074e71b4d29c47cc7abfe4db82fc664: everything but the standing line. At this commit alone the first case of
  tests/world/flooded-walls.test.ts fails (two entries in the table, one named by the line).
- 470129d69765a049c77bf7e7582cff0df67cf469, the head: the standing line's change by itself, one line of one file.

MEASURED: the tree of 470129d69 is the tree of the first branch's head 3d75c1f49, hash for hash. Run again at
470129d69: tsc rc 0, the parts check rc 0, 45 files of tests/world one by one, all rc 0, 430 passed, 155 seconds;
the raw logs carry the head's id in their names.

The two pairs lie beside this paper, at the helper's word (n4427, point 3): `heads.main-beside-take.png`,
`heads.take-beside-S09.png`.
