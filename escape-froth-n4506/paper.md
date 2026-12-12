# Report 121. The mounds at the falls' feet, one take as froth (note n4506, point 3)

Hero, Dec 12, 2026. Labels: MEASURED (by code on my machine), STATED (read or reckoned, not measured), UNKNOWN.
Nothing here is marked built or complete. The part stays a stand-in. No builder scores its own unit: the reading below is mine and is not a score.

- Branch `agent/hero-escape-froth`, head `9ed5189bbeb37b1cc8a022be5aea7345625c9106`, cut from main `65dcc1e81`, one commit.
- What changed: the stand-in's two files alone (`public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb` and its `rough/` twin), their sums and bytes in the two `models.json`, and `parts/PARTS.json` by `npm run parts`. No row, no number of config, no line of code, no case.
- What a visitor gains: at `escape.test` the two tan mounds beside the falls are gone; the falls come down into a low pale skirt at the water's line.

## The first read (before any change)

`froth.py` (numbers only; nothing laid on a picture). Pale = luma over 150 (0.2126 R + 0.7152 G + 0.0722 B of the picture's own values), read in rows 480..719 of 1280 by 720. S13 is `references/approved/... SR3 13 Escape Inside` brought to 1280 by 720.

| | pale, share of the frame | pale, mean colour | where half of it lies | left third / middle / right |
|---|---|---|---|---|
| S13 | 3.66 % | 201 168 137 | rows 520..629 | 0.67 / 1.74 / 1.25 % |
| main `65dcc1e81` | 3.24 % | 191 171 139 | rows 499..546 | 0.91 / 0.57 / 1.77 % |
| take `9ed5189bb` | 4.00 % | 190 170 140 | rows 504..544 | 1.26 / 0.76 / 1.98 % |

The mounds themselves (the file's 43,269 triangles that lay wholly under 0.7 m with a corner over the water at 0.197 m), cast through the still's camera, nothing nearer reckoned:

| | cast place, share of the frame | left, mean colour (pale share) | right, mean colour (pale share) |
|---|---|---|---|
| main `65dcc1e81` | 12.55 % | 136 112 78 (18.3 %) | 158 135 102 (40.4 %) |
| take `9ed5189bb`, the same triangles | 6.66 % | 145 125 93 (25.6 %) | 166 145 114 (46.3 %) |

What the first read says (MEASURED): in sum main's pale is already near S13's in share and colour. The difference is where it lies: S13's lies low and wide over the floor, most of it in the middle third and down to row 629; main's stood up in the mounds and on the falls, over row 546, most of it at the sides.

## The mend (`foot-froth.py`, a plain script; every point, triangle and place on the plan kept)

- Heights: under 0.18 m as they were; 0.18..0.70 m pressed to four tenths of their rise; 0.70..1.20 m eased back into the fall. The foot's mean height 0.342 -> 0.245 m, its highest point 0.700 -> 0.388 m (the water at tick 900 stands at 0.197 m). 41,264 of 113,536 points moved (fine file); 16,631 of 43,665 (rough file).
- Normals and tangents turned by the same law.
- The tint (`_TINT`: 0 the row's own colour, 1 the row's foam): doubled plus 0.1, held under 1, so the maker's torn pattern stays as tears. Mean at the foot 0.452 -> 0.849.
- The mask's blue (open, `COLOR_0`): to 1 at the foot (0.801 -> 1.000), so the hollow's darkening does not lie on the froth.
- Sums: fine file `c14bb75c...` -> `168e5f6d...`, 9,612,468 -> 9,612,472 bytes; rough file `b8f4fa1c...` -> `eef1811d...`, 3,287,428 bytes as before.

## Against the lead's words, plainly

- "froth, not sand": the two mounds no longer stand over the water's line; the foot's cast place fell from 12.55 to 6.66 percent of the frame. MEASURED.
- "as pale as S13's froth there": not reached. The foot's mean rose by 8 to 15 of 255 a channel (left 145 125 93, right 166 145 114) against S13's pale 201 168 137 (room waters: about 208 171 137). The file's two means of colour (tint and blue) are now at their end at most points; paler than this is the row `torrent-water` (look's) or the light, neither mine.
- "flat and spreading along the flow": flat, yes (highest 0.388 m, 0.19 m over the water at tick 900). It does not spread further than it did: the plan is untouched (x and z as on main), so the middle third holds 0.76 percent pale against S13's 1.74. Spreading it toward the middle would bring the file nearer the walker's way out than the 0.45 m it keeps now; the file's paper (`models.json`, `clearOf` "The way out through the hall") words that distance, and whether a standing case reads it for the file as line 252 does for the particles is UNKNOWN (not looked for), so I did not.
- "torn at the edges": only by the tint's own torn pattern. The outline of the form is not torn; no triangle was taken out.
- "moving": no. I found no term of time in the row's lines for running water (`src/world/surfaces.ts` 852..858, 895..906: STATED from that read); the file stands still, the spray over it moves. Movement of the froth itself would be look's line, or a part of my own in code: an ask, not taken.
- My reading of the pair (not a score): the feet read as falls going into the water with a low cream skirt, not as mounds of sand; not yet as S13's wide churn.

## Lines that read against each other (named, not settled)

- The look's wet band (`wetBandM` 0.35, `wetDarken01` 0.5) darkens what stands close over a water line. Whether that line is the risen water in this room, and so whether it darkens the low froth: UNKNOWN (not read). If it does, lower froth is darker froth, against "as pale as".
- Once the water has risen past 0.39 m the foot is under it (before the mend: 0.70 m). From there the feet are the near sheet's foam alone (room waters').

## The frame's time

`pageDrawSeconds` of one draw each, run alone: main 172.850, take 174.195: +0.78 percent (the cap is 5; one draw each, so the load's noise is in it).

## Cases (raw logs in `logs/`, each with WHO, HEAD, COMMAND, RC)

- `tsc --noEmit`: rc 0.
- The escape's group (32 files) in the work tree: 323 of 324; the one red is `src/scenes/escape/site-config.test.ts`, which wants the built site; run alone in the tree that holds the take's build: 4 of 4.
- `tests/tools/parts*.test.mjs`, `tests/scenes/checks-parts.test.ts`, `tests/scenes/hero-waters.test.ts`, `tests/core/page-lines.test.ts`: 90 of 90.
- `src/walk/person-coarse.test.ts` alone: 5 of 5 in 307 s; its held count and sums stand (41,158 ticks; inputs `b8a368bc4328c5fa`, calls `f60dd14efed2ae95`, stood `13e9fa01ad4788db`).
- Not run by me: `tests/core/page.test.mjs`, the quick list whole, `src/perform/whole.test.ts`.

## Files here

`foot-froth.py` (the mend), `glb.py` (its reader and writer), `file.py` -> `file-main-65dcc1e81.txt`, `file-take-9ed5189bb.txt`; `froth.py` -> `froth-main-65dcc1e81.txt`, `froth-take-9ed5189bb.txt`; `chain4.sh` (the draws); `pair/` (main beside take, take beside S13, each half 640 px wide, unmarked); `logs/`.
The stills at preview (1280 by 720) stay on my machine: `out/work/escape-froth/main-65dcc1e81.escape.test.preview.png`, `take-9ed5189bb.escape.test.preview.png`.
