# Report 122. The altar under the tree: the form I named is already there (note n4524, point 2)

Hero, Dec 12, 2026. Labels: MEASURED (by code on my machine), STATED, UNKNOWN. Nothing was built; no branch was cut.

In mail185 I named, from a pair of an older head and not from code (STATED there), that the altar reads as a dark slab on legs with a black gap under it and offered to mend its form. Read by code on main `d8275c992` at `heart.test` (preview, 1280 by 720), that is wrong as a fault of form.

## MEASURED

- The made file `public/models/heart/stone/altar-under-the-tree.glb` (1,864 points, 2,802 triangles, the row `wet-wall-block-stone`) is one solid block: x -0.918..0.715, y -0.992..-0.535, z -47.005..-46.195, against the layout's box 1.65 by 0.47 by 0.8 m (x -0.925..0.725, y -1.000..-0.530, z -47.000..-46.200). Every 1 cm step of its height holds front points: no gap, no legs (`front.py`, `file.py`).
- It has a cap 3 to 4 cm proud of the body, and its front carries relief 93 mm deep, most of its points within 0.3 m of the front's middle: the ring the inventory words ("block stone with a ripple ring on its front and cracked top slabs").
- The layout's front box casts to 25,332 px (cols 498..795, rows 484..570), 6.48 m before the eye. The altar's file covers 87.9 percent of it; what it leaves bare is the box's first row and its last rows (the file is 8 mm short at the foot and 5 mm at the top), not a gap in the middle (`altar.py`).
- The same place in the still and in S12 (the camera of `heart.test` is S12's solved camera):

| | front, mean colour | luma | under 20 | under 40 | the 12 rows under the front |
|---|---|---|---|---|---|
| main `d8275c992` | 66 64 48 | 63 | 7.5 % | 26.3 % | 59 58 36 (luma 57) |
| S12 | 89 78 52 | 78 | 0.0 % | 0.3 % | 148 128 82 (luma 129) |

- The dark "legs": the dark places (luma under 25) at the altar's foot are two patches of 521 and 567 px in rows 566..601, where the only made file that casts is `chamber-paving` (and the stepping slabs over a fifth of one): the floor before the altar's foot, 16 17 9 where S12 is lit (`foot.py`). They are not part of the altar.

## What follows

- Form: nothing of the altar's form is missing by these measures. A new block in its place would change what a visitor sees by little and would not take the dark away.
- What a visitor does see against S12: (a) the front is a quarter darker (luma 63 against 78) with a quarter of it under 40 where S12 has none: shade on a plain face, and the altar's own row; (b) the floor at its foot is dark where S12's is lit: the paving's row or the light. The row is look's file; the light is stopped for every builder. Neither is a made thing of mine.
- So I have built nothing and wait for the word: stop the altar; or its own colour as an ask to look (the row alone, measured before and after by the table above); or another made thing.

## Files here

`altar.py` -> `altar-main-d8275c992.txt`, `altar-S12.txt`; `front.py` -> `front-main-d8275c992.txt`; `foot.py` -> `foot-main-d8275c992.txt`; `file.py`; `chain5.sh` (the draw); `logs/` (build and still of main, the still's paper). The still stays on my machine: `out/work/heart-altar/main-d8275c992.heart.test.preview.png`.
