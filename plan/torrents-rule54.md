# The escape's torrents against rule 54 (n3608, point B)

Written 5:10 PM MT, Dec 9. Readers only: nothing built, drawn or changed; no row, no check, no mark's code touched. MEASURED by git and by code unless marked.

## 1. The line the file was made by
- The method the kit plans for the part: `kit/03-METHOD.md`, the table of The parts register and fallback chain, its row "The flood, the collapse, the sinking and the wave | `escape` | Rooms that break" (line 88), and that section's line 248: "The rising water is a moving surface. Its height in each room is stepped on the fixed clock from where the walker is and which way the walker is going (the rule is below), and written into the take, with spray, foam and torrents through the walls as particles from the tick and the seed. It uses the water of this file (Water, above), brown and fast."
- My file was NOT made by line 248. It is a made mesh: one still model, baked once by a headless Blender script, the same at every tick, drawn once the escape has begun. No particle of it comes from the tick or the seed.
- The line it was made by is the opening's baseline, `kit/03-METHOD.md` line 7: "Take from it what fits: places and props modelled by headless Blender scripts". That line is the baseline for places and props; it is not the line the register names for this part.

## 2. A better technique: not claimed
- I do not claim one. The opening (line 5) reads: "If you find a better technique that meets the same bar, use it and log it in `kit/PROGRESS.md`."
- Logged in `kit/PROGRESS.md`: no. On `origin/main` (`6a982c0a5`) the words "better technique" stand in 0 lines of that file. Its 14 lines that name the torrents are calls and merges; the one that rules the row is line 841: "Dec 5, 2026, 7:09 AM MT: The lead's call, far's first ask: orchids and torrents are built now on a surface `main` holds, as the round door; rows stay stand-in; the look is asked for four rows."
- A verification test passed for it: none. The section's own verification test (line 257, "the early test, Phase 4": the whole collapse on grey pieces, judged in motion) does not try the torrents' making. The tests I hold for the part (`src/scenes/escape/made.test.ts`, the dressing's case; `torrents-top.test.ts`) hold where the file stands, that it is drawn once and its top; none of them is a verification test of a technique.
- So by rule 54 the row stays `stand-in`. It reads so now, on `origin/main` and on `lead/batch17` (`3d9f7ba87`): in `src/scenes/escape/parts.json` `"state": "stand-in"`, `"madeOf": {"by": "stand-in", …}`; in `parts/PARTS.json` `"state": "stand-in"`, `"mark": null`, `"script": null`, `"fallback": null`.

## 3. The row's file and its script
- The row: `escape.torrents-through-the-side-walls-of-the-hall`, method "Rooms that break". Its files as the row names them: `public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb`, `public/models/escape/made/models.json`, `src/scenes/escape/draw.ts`, `src/scenes/escape/made.ts`.
- The file: `public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb`, 9,612,468 B, sha256 `c14bb75c7c39d37156b061750cadcef2e126c6636eee7feae3cd4b04bcb60cfc` (hashed by me from `origin/main` and from `lead/batch17`: the same; the row in `parts/PARTS.json` names the same sum). The smaller set: `public/models/escape/made/rough/torrents-through-the-side-walls-of-the-hall.glb`, 3,287,428 B.
- It came onto the line with commit `5a15fa9448af11f5aab1125b2d47865b130af1f3` ("The escape's torrents, takes 31 to 38, alone, for batch 100").
- The script: `pipeline/blender/roots/build.py`, the function `build_torrents()` (line 3029 at take 38's commit, line 3030 at the branch's head), with its shapes in `pipeline/blender/escape/stone-shapes.json`; branch `agent/scenes-far-bake` (never merged; head `0942247230565d39774226b4cc50805679241e0a`); take 38's commit `b57228972c42e0d88c8b20c6b600ac5f469ef969` (the shapes file alone).
- NOT measured now (no build): that a bake at `b57228972` gives the landed bytes again. The bake branch's own copy of the file at its head is an older take (blob `5c5c321d4`, take 28), not the landed one (blob `bdb27566c`); the shapes file has 14 later commits on that branch (scratch takes 39 to 51 and the wave).
- The recipe's words for takes 31 to 38 are in `pipeline/blender/escape/RECIPE.md` (line 78 on) and `ASSETS.md` (line 856) on `lead/batch17`.

## 4. What it would take to read built (STATED, my reading; not begun)
- By line 248: the torrents as particles from the tick and the seed, with the water of the Water section. That is a new making, and it rests on look's water; it is not begun and no trial is made. The torrents' colour candidate stays stopped.

Free by df when written: 1467 MB.
