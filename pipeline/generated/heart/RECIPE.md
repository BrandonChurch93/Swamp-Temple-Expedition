# The chamber wall of the heart, written by code

Made by the heart's builder on Dec 12, 2026, between 3:05 and 3:50 PM MT, as round 2 of the whole Heart, under the lead's ruling of 2:56 PM MT, Dec 12, 2026 (point 2: "A wall row of the heart's own in config/look.json: yes, that row alone; no other row moves."; point 3: "No Blender: make the wall's shapes by code first, in your own draw or by a script that writes the model file.") and the deputy's note n4644 of 3:04 PM MST. No Blender and no `bpy`: Python 3.14.8 with numpy 2.5.5 and scipy 1.18.1, as this machine has them (nothing was installed for it). No picture was generated, no paid tool was called, and the script opens no picture.

## The files this recipe covers

- `wall.py` and `wall.params.json`: the script and its numbers. No number is the script's own.
- What it writes, in both sets of the heart's made stone (`public/models/heart/stone/` and `public/models/heart/stone/rough/`): the fifteen files `chamber-wall-run-1.glb` to `chamber-wall-run-15.glb`, the file `moss-on-the-chamber-wall-and-roots-down-it.glb`, and those sixteen rows of each set's `models.json` (`materials`, `bytes`, `sha256`). Nothing else.

## What it does

1. In each of those files the stone named `wet-wall-block-stone` is named `heart-chamber-wall-stone`: the heart wall's own rows of `config/look.json` (`surfaces.byName`, `surfaces.pitsByName`, `surfaces.mossRunsByName`; none in `surfaces.coursesByName`, so no courses are drawn over the wall's own blocks). The look dresses a thing by the name its file gives its stone, so the wall alone wears the row; the passage, the steps, the altar, the paving and every other unit keep the shared row, which is not changed.
2. On the seven runs that carry a relief of ripple rings (runs 5 to 11) the look's masks of the file (`COLOR_0`: red moss, green wet, blue how open the skin is) are set in the rings' cuts. A cut is measured from the file itself: a point's depth behind the solid's face, less the least depth found within `nearM` of it on the face; `cutM` says from where it counts and where it counts whole. With the numbers kept, only the blue mask changes (a whole cut is 0.15 open, so the look darkens it as a hollow); the red and the green are left as the bake wrote them.
3. Only a material's name is changed; the names of the files' nodes and meshes, which end in the shared name, stand as the bake wrote them (the look reads the material's name).
4. No point, normal, uv, tangent or triangle is changed. MEASURED by code (a sha256 over those arrays of every shape, each file at 295e89621 and after): the same in 32 of 32 files; 204,318 points and 283,574 triangles over both sets, before and after.

## The command

```
python3 pipeline/generated/heart/wall.py            # writes
python3 pipeline/generated/heart/wall.py --check    # writes nothing; says what it would change
```

It reads `world/layout.json` (the runs' places), `wall.params.json` and the files it writes. Run a second time it writes nothing: MEASURED, "0 file(s) written" for both sets, the same sums.

To change a number of the masks, start from the bake's files (those of 295e89621, or a new bake) and run it once: the masks are only ever raised (red, green) or lowered (blue), so a run over files already written cannot take a mask back.

## The sums after the run (sha256)

- `public/models/heart/stone/models.json`: `8820916971df2f2a9f0448afdd88d8afe0b94589c9df18255ab611c64d5dddc4`
- `public/models/heart/stone/rough/models.json`: `51d97312c3260e0e7326da7a7468dad99a8b95ecb739e9780217eac14685af88`
- the 32 written files, read one after the other (the full set's fifteen runs as the shell sorts their names, its moss, then the smaller set's the same way): `d25730868e36e013940c7ee3df048d3661ba9cef943aa903a0c905ff5d9f0679`
- each file's own sum stands in its row of `models.json`.

## The numbers kept, and what was tried

In `wall.params.json`, each with its note and LOG. Seen in rough stills w1 to w12 and previews w2p, w4p and w5p of the view `heart.test` beside S12, unmarked, by the builder alone; a blind reader has not judged them.

- Moss in the cuts (1.0, 0.75, 0.55): the rings stood as heavy dark drawn targets. Kept: none added.
- Open 0.6 alone: the rings were lost. Kept: 0.15.
- Wet 1.0 with the moss: darker still. Kept: none added.

## What other rooms see of it

The chamber wall's front runs are the far wall of the flooded room, and the hall of roots sees a run through its doorway: the views `flooded.test` and `roots.test` change where the heart's wall stands in their frames (the lead's ruling of 2:56 PM MT, Dec 12, 2026, point 1). The counts, where the pixels lie and the unmarked pairs go to the deputy with each round; they are not kept here.

## Not done here

- The wall's top broken deeper than the bake broke it: not started. It moves points; it waits for the lead.
- Rings over 2 m across: not started. The bake's reliefs are 7 rings of 0.14 m (1.96 m across), at most 0.065 m deep and half worn away (`src/scenes/heart/stone.test.ts`); `world/layout.json` says "Large ripple-ring reliefs 1.4 to 2 across". Larger ones wait for the lead.
- The bake itself (`pipeline/blender/heart/stone.py` on the branch `agent/scenes-far-bake`) is not changed. A new bake writes the shared name again; this script is then run after it.
