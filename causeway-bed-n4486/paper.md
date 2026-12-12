# The causeway's bed under the crossing's water, by the files (the deputy's note n4486, point 3)

Report 119 of the hero's second builder, Dec 12, 2026. Words and measures only: nothing built, nothing drawn, no file of the repository changed.
Read at main `71d40e9cc`. I have not seen near's picture: what the patch looks like is near's measure, not mine.
Labels: MEASURED (a number of a file), STATED (read in code or a paper, not proved by a draw), UNKNOWN.

## What lies there (MEASURED: `masks.py` -> `masks-71d40e9cc.txt`, and `world/layout.json`)

- The layout lays two boxes edge to edge at z 20: "Bed beside the causeway" (x -9..9, z 4..20, top at -2.2) and "Bed under the crossing"
  (x -10..10, z 20..40). The causeway's area runs on to z 21.75, so the seam lies 1.75 m inside it, under the water before the steps.
- My file `public/models/causeway/bed-beside-the-causeway.bed.glb` (part `causeway.bed-beside-the-causeway`): the silt's sheet, 4,761 points, x -9.00..9.00, z 4.00..20.00,
  the row `silt-floor`; 14 broken stones, 631 points, z 9.50..18.56. **Every point's colour is red 0, green 1, blue 1**: no moss, wet, open.
- `public/models/boardwalk/crossing-bed-under-the-crossing.glb`: 1,681 points, x -10..10, z 20..40, the same row `silt-floor`.
  **Every point's colour is red 1, green 1, blue 0**: moss, wet, deep in a hollow.
- `public/models/boardwalk/bed-under-the-boardwalk.glb` (z 38..56), the bed on the crossing's other side: red 0, green 1, blue 1 at every point, as mine.

## Is that the cause

Yes, by the files and the shader (the masks MEASURED; their effect STATED from `src/world/surfaces.ts`, lines 934..937 and the hollow's lines at 1276..1301, with
the numbers of `config/look.json`): the two beds wear one row, so all that differs at the seam is the mask.

- Blue: the colour is multiplied by `hollowDarken01` 0.45 where blue is 0 and by 1 where it is 1; of the mirrored light a hollow keeps `hollowMirror01` 0.1 and of
  the soft light `hollowSoft01` 0.8. The row is wet and glossy (`wetGloss01` 1; under the water every face is wet, whatever the green says). So my bed gives back
  the whole of the sun's mirrored light and its whole colour (0.075, 0.06, 0.04: a red-brown), the crossing's bed a tenth of the one and under half of the other.
- Red: the crossing's bed gathers moss at every point (red 1), mine at none.
- So right of the steps, where the eye sees the bed through the water as far as my file's edges (z 20.00, x 9.00 by the file; near's 19.98 and 8.98), my bed stands
  lit and red-brown against a dark, mossed bed. That it is orange-red in the picture: near's measure; STATED by me, not seen.

## The one change that hides it

In my file, the points' colours of the silt's sheet are written as the crossing's bed has them: **blue 1 to 0 (and red 0 to 1, so the moss does not stop at the seam)**,
at its 4,761 points; the stones keep theirs.

- Cost: a plain script on the file's colours (no new form, no new map, no Blender); the file's sum in `public/models/causeway/models.json`; the causeway's cases
  that hold the file; one still at preview tier and its pair at near's view, for the deputy's look.
- What it does not do: it hides the patch by making my bed as dark as the crossing's; it does not say which bed is right.

## Lines that read against each other

- `public/models/boardwalk/models.json`, `vertexColour`: "blue: how open the skin is (1 open, 0 deep in a hollow): below 1 only in the valleys between the flutes of
  the trunks ... 1 at every other vertex". The crossing's bed in that folder has blue 0 and red 1 at every one of its 1,681 points. Its neighbours on both sides
  (mine and the boardwalk's bed) have red 0, blue 1: the crossing's colours are the others' with red and blue changed over.
- So the seam can be closed from either side. From the crossing's side (not mine) the crossing's bed would be written open as its folder's note says: then no seam
  either, but the whole bed under the crossing would stand as light as mine does now. Which of the two the water wants is the lead's, not mine.
