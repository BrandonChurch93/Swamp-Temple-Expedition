# hero_second_builder: report of 6:54 PM MT, Dec 5, 2026

Branch `agent/hero`, tip `cc636a9f` (it holds `main` at `d10436e5`). Bake scripts: `agent/hero-bake` at `6342840f629fcbea242efa088499ea49e0d06b74`. Free disk 6408M.

## Heads, green or red, by which lines

- `f6d99b11ca047f3885eab84a495e8d71e5557bd6`: GREEN by my four alone, MEASURED 5:37:08 to 6:08:49 PM MT, nothing beside it: `npx tsc --noEmit -p .` 0; `npm run build` 0; `npm test` 0 (213 of 213 files; 2,263 passed, 1 expected fail, 2 skipped); `npm run determinism` 0. Named to `tools_builder` at 6:09 PM MT.
- `5fbfe421904bd8cdda4fcc0b353cd7653e659741` (the far heads without their stumps): GREEN by my four alone, MEASURED 6:22:17 to 6:54:43 PM MT, nothing beside it: `npx tsc --noEmit -p .` 0; `npm run build` 0; `npm test` 0 (213 of 213 files; 2,263 passed, 1 expected fail, 2 skipped); `npm run determinism` 0. It holds `f6d99b11`.
- Commits after `5fbfe421` up to the tip: text and looks alone, not run by the four.
- `a61d3560662adddbc98bf4e924081199cc37f5b4`: green by my four, 4:02 to 4:34 PM MT, named to the tools at 4:35 PM MT; both heads above hold it.

FOR THE BATCH: 5fbfe421904bd8cdda4fcc0b353cd7653e659741 on `agent/hero` (green by my four, 6:54 PM MT; it holds `f6d99b11` and `a61d3560`; whether `hero_builder` told the tools that the head holds `3a640ac2` is UNKNOWN)

## What I did since the last report (my limit mail of 3:20 PM MT and n3043, n3044)

- n3043, ask 2 (a): the near right head's disc wider and taller than its box, thick rods. MEASURED by code how far it stands out of the layout's box: left 0.273, right 0.384, front 0.172, behind 0.472, above 0.423 m; the rods do not stand out; nearest such point to a walker's eye 1.351 m (arm 0.75 m); no layout solid met; box and solids unchanged. In `a61d3560`.
- n3043, ask 4 (b): the scratch pair for a wider reach of the right fallen head. Best place at the bound of a third shows 1.09 times the face; way (a) stays. Nothing laid.
- n3044, "pale": the two fallen heads damp all over (take 16; wet at the water 0.5 to 0.8, fading over 2.5 of the height; the first number of `fallenMoss` stays 0.23). MEASURED, the right head where it shows, darkest tenth, median, lightest tenth of 255: 34 60 77 before, 29 47 62 now; `S04` 55 76 155. In `f6d99b11`.
- n3044, "no water round them": NOT mended, and not mendable in my folders. MEASURED from `world/layout.json` by code: from the camera of `S04` a free line reaches 0.138 and 0.147 of the water round the two heads and none of the water before them; the head platform's wings hide it (the water lies 1.2 m under the deck). A what-if in memory alone: the water's top 0.5 m higher gives 0.488 and 0.518, and 0.449 and 0.420 before the heads. See ask 1.
- The near right head without the stump on its disc (in `f6d99b11`); both far heads without their pointed stumps (in `5fbfe421`): `variantTrunkEach` to 0.0, as `S04` has the three.
- Numbers for the look, sent to `look_builder` in two low-priority lines (5:20 and 6:23 PM MT): the near heads' faces stand where `S04` has them (median 28 and 31; `S04` 34 and 27); the far heads do not (median 38 and 34; `S04` 81 and 80; lightest tenth 67 and 57; `S04` 183 and 167).
- All of it with its looks and measures in `pipeline/blender/causeway/sample/REPORT.md` on `agent/hero`.

## Worst place by name

The causeway's two fallen heads (`Fallen head in the water, left` and `right`): small, half hidden by the wing, the kerb and the near plinth, in shade, their faces do not read, and no water is seen round them. Second: the two far standing heads, near black where the picture's stand in lit haze.

## What comes next

1. The low knot left on three crowns: a splintered stub of the trunk's break still stands where the trunk's height is 0.0. One condition in `roots.py` on `agent/hero-bake` (written, not baked yet), one scratch bake, then the three heads baked anew, their rows, a four.
2. Then the worst I can mend myself beside `S04`: the near right head's rods (dark and thin beside the picture's pale bars), and the fallen heads' faces from the walker's nearest standing places.
3. The crossing's head and its mound stay undrawn by my heads until the lead's addendum on its box (n3043, ask 3).

## Asks, one line each, with my recommendation

1. Water round the fallen heads: an addendum that lifts the water's top beside the causeway by 0.5 m (to 0.7 m under the deck). Recommendation: yes; it costs the two water solids, the two fallen heads' boxes, one bake of mine (6 minutes) and whatever else reads that height (UNKNOWN to me). I change nothing under `world/`; until it is ruled the heads stay as they are.
2. "Pale" (n3044) reads against "the faces stay pale" (n2930, point 3; n2940, points 3 and 4). Recommendation, taken: the later note holds; the stone's row and the moss stay, the wet alone darkens them, and one number takes it back.
3. The far heads near black: the look's air and light over the far end of the causeway. Recommendation: `look_builder` takes it; sent with numbers.
4. n3043, point 5 ("the lead's addendum on the disc's size in `world/layout.json`") read against its ask 2 ("The box and the solids stay unchanged"): n3045 says it is the carried stone disc, not my head's; nothing to rule. I changed nothing in the layout.

## Slips and differences from the lead's words

- After the memory cut of about 5:20 PM MT three steps ran before the saved brief was read (a clock read, one line to `look_builder`, a wait on a bake). It was the third time. After the cut of about 6:50 PM MT it happened a fourth time: two waits on the running four came before the brief; it was read whole at 6:52 PM MT, with the twelve notes, before anything else was done.
- One push came 22 minutes after the one before (5:57:21 to 6:19:46 PM MT), while a bake ended.
- Ask 2 of n3043 said one scratch bake; two ran.
- n3045 has me push a third branch, `agent/hero-report`; my brief names two. The later note holds; only `report.md` and the three pictures go onto it.

## The pictures

- `p1.jpg`: the whole working frame of the page (film tier, `causeway.test`, from the camera of `S04`, 6:22 PM MT) over `S04`. Worst fault: no water beside the way and no lit haze; the far end is dark boxes and a curtain of red-brown stems where the picture is open to the gate.
- `p2.jpg`: both fallen heads' parts of the frame: take 15, take 16 (damp), `S04`; the left head's over the right one's. Worst fault: each reads as a flat slab in shade, half hidden, with no water round it.
- `p3.jpg`: the middle part of the frame with both far heads: with their stumps (5:28 PM MT), without (6:22 PM MT), `S04`. Worst fault: the far heads are near black and their faces do not read; the picture's stand lit in haze over open water.

UNKNOWN: whether `hero_builder` told the tools that the head holds `3a640ac2`; which stills the lead looked at at 4:01 PM MT.
