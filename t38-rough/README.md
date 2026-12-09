# Proof for the lead's measure: the four further rows at the rough tier (take 38)

A proof branch. It is never merged anywhere and nothing on it is offered.

- Rows: roots.walker, roots.test, logrun.test, gate.test. Tier: rough, 2720 by 1530 px, lossless PNG, unmarked.
- `before/`: drawn on main `1ae62470a4108e88a644ba32346c424128668f49` (tree `0391e607e65aef4acce4b3e07b89371d72e48e1b`). `after/`: drawn on `84ccf40d59186aaaf8ff218db1478d13c3b7ee64` (tree `ca7eaa8f46aa9f1a7ad03fff09f143a8ca68b2e8`), the head of `agent/creatures-take38`. One machine, one draw at a time.
- For each row and side: `<row>.png` (the still), `<row>.json` (its record), `<row>.ids.png` (the ids still of the same view and tier), `<row>.ids.json` (its record).
- `sha256.txt`: the sha256 of each of those 32 files.
- `rows-rough.txt`: ONE LINE A ROW: the count of differing px, their box, the id colour they lie on, the count off the animal with 2 px of edge allowed, and why.
- `rough-list.txt`: all 22 rows at the rough tier, the pixel hash before and after, the count of differing px and their box.
- `onanimal-rough.txt`, `offpx-rough.txt`: the two measures behind `rows-rough.txt`.
- `glb-rough.txt`: what differs between the two `public/models/spider/spider.rough.glb` (git blobs `00ddef9027bd1f8ee6c70c4107ec27a8cf6ac109` before, `25f4637f7c651ecbeca5676d064ba5f85cbfc1b8` after): `_TONE` alone, in 476 of 64,783 points.
- `offsign-rough.txt`: every differing px is lighter after, on the animal and off it.
- `scripts/`: the five scratch scripts that wrote those texts. They read the PNG's px as numbers and write text alone; none writes or marks a picture.

STOP AND WRITE, by the lead's own test: in three rows some differing px lie off the animal's id colour with 2 px of edge allowed: roots.walker 58, roots.test 12, logrun.test 4. Their boxes stand in `rows-rough.txt`. Nothing is mended for them; the lead rules.
