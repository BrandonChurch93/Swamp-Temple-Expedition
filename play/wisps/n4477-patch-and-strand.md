# n4477, points 3 and 4: the orange-red patch, and the strand's colour and thickness (near, Dec 12, 5:26 AM MT by the clock)

Words and numbers only. Nothing was built or changed for either point. No picture was marked.

## Point 3: the orange-red patch on the water right of the steps

WHAT (MEASURED by code on the still of crossing.test, 2720 by 1530, and world/layout.json):
- The patch is the causeway's built bed seen through the causeway's right sheet of water: the part `causeway.bed-beside-the-causeway`, file `public/models/causeway/bed-beside-the-causeway.bed.glb`, the layout's solid "Bed beside the causeway" (a floor box, x -9 to 9, z 4 to 20, top at y -2.2).
- How it was found: the reddish pixels (red over 120, red 45 over green, green 10 over blue) lie in one flat four-sided patch, x 2,204 to 2,719, y 902 to 1,106, 31,970 pixels, middle colour (194, 138, 100). Its near edge runs level at row 1,106 at x 2,400, 2,500 and 2,600 (at x 2,700 the post's reflection cuts it at row 1,079). Cast through the layout's camera of S03 onto the bed's plane (y -2.2) that row is z 19.98: the bed's box ends at z 20.0. Its slanted edge casts to x 8.98 and 8.99: the box ends at x 9.0. On the water's plane (y -1.2) the same edges fall at z 25.03 and x 6.3, where the layout has no edge of anything.
- The crossing's own bed (`crossing-bed-under-the-crossing.glb`, z 20 to 40) begins at the same line and reads dark: the patch ends where the crossing's bed begins.

WHY it is orange-red and the crossing's bed is not (read in the files; RECKONED as the cause, not proven by a draw):
- Both beds wear the surface `silt-floor` ("soft brown mud", colour 0.075, 0.06, 0.04).
- They differ in the mask every point carries (the glb's COLOR_0): the causeway's bed (0, 1, 1) at every point, the crossing's bed (1, 1, 0) at every point.
- In `src/world/surfaces.ts` the mask's blue says how open the skin is (the note of `hollowDarken01` in config/look.json: "1 open, 0 deep in a hollow"): at blue 0 the colour keeps 0.45 of itself (hollowDarken01) and loses mirrored and soft light (hollowMirror01 0.1, hollowSoft01 0.8); at blue 1 it keeps all. So the causeway's bed is drawn as open brown mud in the low warm sun under clear water, and the crossing's bed as mud deep in a hollow. The mask's red (moss) differs too: 0 on the causeway's bed, 1 on the crossing's.

WHOSE:
- The file is the hero builder's: parts.json of the causeway names its script on `agent/hero-bake` (commit 0906d3cb, `pipeline/blender/causeway/sample/bed_bake.py`).
- The numbers that darken a hollow are the look's (config/look.json, src/world/surfaces.ts).
- The crossing's bed, the dark one, is near's. I changed nothing.
- UNKNOWN: which of the two masks the lead wants. S03 shows no such patch, so the plain mend would be the hero's: the bed's blue at 0 as the crossing's bed has it, or the same mask on both.

## Point 4: the moss darker and thicker than S01's and S03's grey threads: one mend, in words

MEASURED (`scratch/strand_measure.py`, raw-strand-measure.log; a plain box of each picture where moss hangs before bright fog; a pixel is strand when its luma is under 0.75 of the box's bright ground):

| | S03, box 1820,10 to 2180,290 | ours (take 179), box 2200,60 to 2700,430 |
|---|---|---|
| strand's middle colour | (186, 155, 104) | (117, 98, 71) |
| strand's luma over the fog's, middle | 0.65 | 0.42 |
| level runs of strand, middle / three quarters / ninth of ten | 2 / 6 / 16 px | 4 / 11 / 22 px |
| strand's share of the box | 0.25 | 0.38 |

(Two more boxes of each are in the log; they hold trunks and limbs, so they read darker in both.)

Where our numbers come from (read in the files):
- The moss wears the folder's sheet `public/models/boardwalk/hanging-moss.colour.png` (1,254 by 1,254, with a cut-out): 0.264 of its texels are strand; their middle colour is (82, 82, 77); a level run of strand is 7 texels at the middle, 26 at three quarters.
- The look's row `hanging-moss` multiplies the sheet by sheetTint (0.62, 0.66, 0.60) and lets 0.35 of the light through (through01).
- A tress is one ribbon 0.11 m wide at the middle (take 179).

THE MEND I would make, one, in my own files (no look number, no mesh, no point moved):
an own colour sheet for the moss of the crossing's and the landing's trunk files, made by code from the folder's sheet and named for those files the way the crossing's table already names an own colour sheet for a file's surface (the case "names for its own files a colour sheet in the place of the folder's" holds that; I have not yet tried it for the surface hanging-moss):
1. COLOUR: the strand's texels times 1.6 and a little warmer and greyer, so that (82, 82, 77) becomes about (131, 126, 110). 1.6 is the measured gap: 186 over 117 is 1.59; 0.65 over 0.42 is 1.55.
2. THICKNESS: the cut-out worn away by one texel a side where a run is 5 texels or more, so the middle run goes from 7 to about 4 texels and the strand's share of the sheet from 0.264 to about 0.15. On the frame that should take the level runs from 4 px toward S03's 2 and the strand's share of a box from 0.38 toward 0.25 (RECKONED, not drawn).
- It writes: one png of about 1.3 MB; rows in the two tables; one draw of crossing.test and one of landing.test (about 18 minutes each); pairs beside S03 and S01.
- Risk, RECKONED: far strands thinner than a pixel may drop out under the cut-out, so far tresses could read sparser; that is toward S03, but a bunch could break into dots. One draw shows it.
- The other way, if the sheet must stay: the look's sheetTint for `hanging-moss` from (0.62, 0.66, 0.60) to (1.0, 1.0, 0.94), the look's number and not mine; it mends the colour only and for every unit's moss at once.
