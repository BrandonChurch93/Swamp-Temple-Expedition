# The escape's four stand-in rows: a plan, nothing built

By the builder of the far scenes, 3:16 PM MT, Dec 9, on the deputy's note n3563, point 2. Paper only: nothing is built, no picture is drawn or opened, no tracked file is changed. Read by code at main `d59e13445`. MEASURED unless marked. Nothing here is approved.

## 1. `escape.the-wave`: can be built, once

- Words and picture: `kit/02-SUBJECT.md` line 70 ("wave front about 12 m from the bow, 1 to 1.5 m high"; "one wave rolls out"), 105, 118 ("The 3 or 4 dark shapes in the wave are logs and wreckage"); `world/layout.json`, area 9, the solid "The wave" (20 by 1.25 by 1.5 m, with its travel). Picture `S14` (`config/showcase.json`, `keys.S14`).
- Files. Made: `public/models/escape/made/the-wave.glb` and `rough/the-wave.glb`. Changed: the two `models.json` beside them (one row more; the three files on main stay byte for byte), `src/scenes/escape/parts.json` (the row names the file), `src/scenes/escape/made.test.ts` (lines added only). On my bake branch `agent/scenes-far-bake` (never landed): `pipeline/blender/roots/build.py` (`build_wave`, line 3379), `pipeline/blender/escape/stone-shapes.json`, `RECIPE.md`. No code of the page: `made.ts` already draws a thing's made file in place of its grey box once its row hands one in. All inside my label.
- Stopped work: none needed. The form: way one of my paper `wave-another-way.md` (report branch, Dec 9, allowed as paper by n3333): one smooth dark body with short curled crests, the froth as the maker's mark, wearing the look's standing surface `torrent-water` ("any other falling or running water built as made files"); no key touched. Built ONCE: one bake, the tests, one check still read by code, offered; no second take. What it will not give (STATED): soft spray and the blue dusk (a new key and the light: stopped). The kit's own surface "Dusk surf and foam" (line 213) is not in `config/look.json`. Takes 3 and 4 of Dec 8 are not offered (n3333); take 4 lies on my disk (7,083,428 B) and is not what I would lay.

## 2. `escape.the-rising-water`: LEFT, it needs stopped work

- Words and picture: `kit/03-METHOD.md` line 248 ("The rising water is a moving surface … with spray, foam and torrents through the walls as particles from the tick and the seed. It uses the water of this file (Water, above), brown and fast"); `kit/02-SUBJECT.md` lines 269 to 272 and 536 (SP16: "Inside, the water rises room by room"). Picture `S13`.
- Files: its height, rule and sheet are built and tested (`src/scenes/escape/system.ts`, `draw.ts`), and the page already draws that sheet as the look's water (`src/world/pool.ts`, its head: "the water that rises in a room"). What is not built is outside my label: the contract holds a water sheet only as a stand-in (`src/core/draw.ts` line 122, `standIn: true`) and holds no particles; the engine's.
- Stopped work: yes: "brown and fast" is the water's look. `config/look.json` holds no "Brown flood water" (kit line 213): a new key of a scene's water. The spider: the two CAN be built apart (`src/scenes/escape` names the spider once, a config path, `config-paths.ts` line 18; the water moves no thing).

## 3. `escape.the-swamp-over-the-temple`: LEFT, it needs stopped work

- Words and picture: `kit/02-SUBJECT.md` line 536 (SP16, in my words: outside the swamp holds its height and the temple goes down while the causeway holds), 105, 433; `kit/03-METHOD.md` line 256. Picture `S14`.
- Files: its sheets are built and tested (`src/scenes/escape/sinking.ts`, `swampOver`). As row 2: the contract's water sheet (`src/core/draw.ts`) and the planned surface under `src/world/` (`kit/03-METHOD.md` line 202): the engine's.
- Stopped work: yes: it is the open swamp's water; outdoor water's look is stopped (n3311). Every row of the method "Water" reads stand-in in `parts/PARTS.json` (11 of 11).

## 4. `escape.torrents-through-the-side-walls-of-the-hall`: built already; only the row's word is open

- Words and picture: `kit/02-SUBJECT.md` line 70 ("Two torrents burst through the hall walls"), 311, 574 ("The flood water is brown swamp water carrying mud and leaves"); the layout's `changes` of area 6 ("2.5 to 3 m up"). Picture `S13`.
- Files: none made. The made file is on main and drawn (9,612,468 B, sha256 `c14bb75c7c39…`). Changed: `src/scenes/escape/parts.json` alone (the row reads built, by script, with branch, commit and path). The row of `parts/PARTS.json` follows by the tools; I do not commit it (n3315).
- Stopped work: none; the colour candidate is not touched. The row reads stand-in only because "a row's word never changes on a builder's word" (n2630): it needs the lead's look, not a build. No pixel changes. Said plainly: a made mesh; the particles of `kit/03-METHOD.md` line 248 are not built.

## Cost, time, tests

- Disk: the wave about 30 MB (STATED: one bake set about 25 MB, the two files forecast under 1.5 MB at the film set). The torrents' row under 1 MB. Free now: 1968 MB (over the 1,500 asked). A whole four does not fit my machine (start line 2,400 MB, n3460): asked of a free machine.
- Time, STATED: the wave about 100 minutes from the word (the maker 40, the bake 6 by the last set's log, laying and rows 15, the folder's tests one at a time 15, one check still 5, the paper and the offer 15). The torrents' row about 20.
- Tests: `src/scenes/escape/escape.test.ts` line 257, the words at 266 ("it reads built and no made file is handed in for it"); `src/scenes/escape/made.test.ts` line 104 (bytes, hash, hosted size, only surfaces the look holds), 131 (each file fills its thing's box and stands no farther out than the config lets), 190 (drawn at every state wherever the escape has its thing, once, moved as the thing is moved, "and no grey box of that thing beside it"), 264 (each smaller set holds the same things; "a set that lacks a thing is caught"); for the torrents line 211 and `torrents-top.test.ts` line 37. No test is weakened; lines are added only.

## Order asked

1. The wave, way one, once. 2. The torrents' row, if the lead takes the file as it stands. 3. The rising water and the swamp are left: the engine's contract and the water's look.
