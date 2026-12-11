# The gate's round stone door: a new take, more of the rim's front edge knocked off

The deputy's notes n4118 and n4126 of Dec 11, 2026 ("One first-pass take of each of the four, each by its script";
"a take is a real change of shape"). A first pass. Nobody has looked at it: no render, no picture written, drawn
or opened. The look the lead's note n2940 names for the door is put off to the quality pass by lead-0630 and the
deputy's n4126: owed, not waived.

- The script is this branch's `pipeline/blender/gate/stone.py` (the hall's `pipeline/blender/roots/build.py`) with
  the gate's `stone-shapes.json` (the door: take 60). This take runs them unchanged at commit
  `7dda55c2d6d695f2921540906d74cd5665386f16`, with main's config, look, layout and inventory at
  `ad22a5e4efe84fdc594cdce0f0360d6d970a34e8` beside them.
- The command, from this branch (the runner and the shapes as committed at `30c3179b4`), Blender 4.5.17 headless:
  `bash pipeline/blender/gate/round-door.sh <the repository> <a folder to work in> <the folder to write> <blender>`
- What differs from take 60, in the shapes alone (`round-door-shapes.py` writes the copy): nothing but the door is
  built (`only` is empty and the keys of the front's dressing are left out), and three numbers of
  `roundDoor.rimChips`: `from01` 0.25 to 0.1 (the rim is chipped along more of its round), `inM` 0.07 to 0.1 (a
  chip reaches further in on the front), `deepM` 0.09 to 0.12 (and further down the side). The lead's note n3047
  of Dec 6, line 2, asks "a worn, chipped rim". No other number of the door differs.
- MEASURED (run door-b, 7:39 AM MT, RC 0, at `30c3179b4`):
  - `round-stone-door.glb`: 549,928 bytes, 8,064 triangles, sha256
    `70d8f6483741083d86c13c466db38510a690d6011bcdfe5a80cf8a500b9ac4fa` (it stood at 549,208 bytes, 8,064 triangles).
  - `rough/round-stone-door.glb`: 549,924 bytes, 8,064 triangles, sha256
    `3fad6bf51fcf77e84eb497d91f515bb38359bcdf62e730ed99bb4dd3cc25f6e8` (it stood at 549,204 bytes, 8,064 triangles).
  - 332 points of the take lie further than 0.0005 m from every point of main's file, the furthest 0.027 m, their
    mean 0.018 m. The table's `stone.roundDoor.volumeM3` reads 1.3701 where it read 1.3729 (the whole cylinder:
    1.5928).
  - Material `round-door-stone`, as before. No node is posed.
  - Against the door's cylinder of `world/layout.json` (centre 0, 1.45, -0.15; 2.6 across, 0.3 thick): the
    greatest radius from the axis is 1.3000 m, z runs from -0.3000 to 0.0000: nothing out of it.
- MEASURED first (run door-a, 7:37 AM MT, RC 0): with the three numbers left as take 60 has them the runner writes
  main's bytes again (549,208 and 549,204 bytes, the same sha256). That run gave the numbers by a trial line of
  the shapes' script that is not in the committed file.
- The script writes its tables beside the door; of the take only the door's two files, its two rows and the two
  `volumeM3` numbers go to main.
- No solid moves and no floor changes: the walk's door is the cylinder of `world/layout.json`, as it was. The
  chips are drawn only.
