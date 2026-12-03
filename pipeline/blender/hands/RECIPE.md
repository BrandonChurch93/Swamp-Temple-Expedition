# The walker's hands and the things they hold: the recipe

What this recipe is for: `public/models/hands/hand-right.glb` and `public/models/hands/hand-left.glb` (the paths are `hands.build.models` of the config). Each file is written by a script (kit/06-ASSETS.md, Built assets: the script is the recipe). No picture was generated for either, no picture-to-model tool was used, and no file from outside the build is inside them. The scripts live on the branch `agent/hands-bake` only, which is never merged into `main`; `src/hands/model.json` names its commit, the commands, and the bytes and the sha256 of each file.

The machete, its sheath and the lantern are built by the same branch and are NOT handed in yet: no file of theirs lies in the repo, and on the page they are still stand-ins. What is planned for them stands below, so that the one line on the blade is on record.

## The hand (`hand-right.glb`, `hand-left.glb`)

- One skin over a skeleton of 17 bones (the palm, the wrist with the forearm's stub, three bones for each finger, three for the thumb, whose base is free). The file's frame: metres, +y up, the wrist at the origin, the fingers toward -z, the back of the hand up.
- The shape: lofts of the palm, each finger and the thumb, the ball of the thumb, the heel of the hand and the web to the forefinger, joined into one skin by a remesh; then the relief by moving its points: the domes of the knuckles and the valleys between them, the tendons on the back, the folds at each joint and across the palm, the hollow of the palm, the pads of the fingers, the nails as sunk plates, the bone and the cords at the wrist. Then it is thinned, unwrapped (`TEXCOORD_0`) and weighed to its bones by script. The sizes come from `hands.build.handSizeM` of the config; the shares of each part stand in `proportions.json` beside the script.
- The masks: `COLOR_0` is the look's (red: moss, 0; green: wet, 0; blue: how open the skin is, lower in the folds and hollows). The one material is named `walker-skin`; the look puts the surface on by that name. `TANGENT` is in the file.
- The poses: open, and shut round a rod of `hands.build.macheteGripM` laid across the palm, each finger bent joint after joint until it lies on the rod. Both are written beside the file as the turn of every bone in its parent's frame; `src/hands/skin.json` carries them, and `src/hands/rig.ts` sets each bone between the two from the state at every tick. No action is inside the file.
- The left hand is the right hand's file mirrored by `mirror.py` (every place, normal, tangent and bone), not a mirrored pose: a mirrored pose would turn the faces inside out.

## The machete, its sheath, the lantern (not handed in yet)

- Lofts, lathes and tubes by `tools.py`, numbers in `tools.json`, beside the pictures `T-A` and `T-B` (`keys` of the config).
- The blade: the drawn shape follows `T-A` (its belly 0.0725 m high); `hands.build.macheteBladeM` stays as it is, since it is what the cut is measured with, and no key changed.
- The machete: the blade with its bevel (a hard line) and nicks along the edge, the grip of two wooden scales swelling to the butt, three brass pins, two wraps of copper wire, a knotted cord through the butt. Its origin is the middle of the grip; the blade runs toward -z, its edge down.
- The sheath: a flat pocket that follows the blade, open at the mouth, with a brass tip and band, a strap, the cord wound beside the band, a row of stitches on each face along the sewn edge, and the loop for the belt. Its origin is the mouth; it runs toward -z.
- The lantern, as `T-B` shows it (a top ring and a belt hook, no bail): tank, burner, plate, glass, gallery with holes, hood, a cap on posts, two bent tubes, the crossed wire guard with its twisted ends, the filler cap, the wick's knob, the ring, the hook. Its origin is the top, where it hangs; `lantern-flame` is a mesh of its own in the same file.
- Materials by name, for the look: `machete-steel`, `tool-grip-wood`, `tool-brass`, `tool-copper`, `sheath-leather`, `lantern-tin`, `rusted-tin`, `lantern-glass`, `lantern-flame`. Wear, rust and soot are not shape: they are colour sheets, one for each material, baked by the same script from layers of wear that stand as numbers in `tools.json` (`--sheets`; no picture generator), in the form the look reads beside a model (`src/world/maps.ts`). They are not handed in yet either.

## To make them again

Check out the commit `src/hands/model.json` names on `agent/hands-bake`, and from the root run the commands that record lists, with Blender 4.5.17 LTS. The same commit writes the same bytes (MEASURED for the hand, twice, Dec 3, 2026).
