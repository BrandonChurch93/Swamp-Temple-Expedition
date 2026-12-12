# landing.test and the boardwalk's vines: the lead's four questions (the deputy's notes n4646, n4652, n4657)

Written 3:42 PM MT, December 12, 2026 (read from the machine). Every number here is MEASURED by code (split.py, viewmask.py and glbinfo.py beside this paper), unless it is tagged otherwise. Masks are made from the scene's own shapes through the view's camera into empty arrays, never onto a picture. No picture of this folder has a mark on it.

The stills: main 8f77a8ff and the round 2 head 97addb54, landing.test, 1280 by 720.

## (iv) The same tick, the seed held

Both panels of the pair are the view's own state as the page's record of each draw says it: the preset "start", tick 600, no tick asked, seed 1936, the same sum of the config (8ec5f4e5...) and of the layout (1f699fd3...) in both records, the tree clean at both commits. Nothing else was set.

## (i) Tier and samples

Both panels of the pair (round-2/landing-p1.png and landing-p2.png) were drawn with

    npm run still -- --scene world --view landing.test --tier rough --width 1280 --height 720 --out <path>

which is 1 sample. UNKNOWN to me: the tier of the landing's own three panels. If they are preview panels (4 samples) they cannot be laid beside these: main at preview against main at rough differs in 796,844 of 921,600 pixels (121,184 by more than 8 of 255; largest step 227), which is grain, the moss's blur and the dapples' edges.
A preview pair is in this folder for that reason: preview-p1.jpg and preview-p2.jpg (the same command with --tier preview; 4 samples; tick 600).

## (ii) The floor

Main drawn three times at the pair's settings (2:18 PM, and twice at 3:36 PM, the later two after a fresh build): the three files have the same bytes (sha256 478540c795e96296...). 0 pixels differ. There is no noise between two draws of one build.

## (iii) The vines casting no shadow

A trial of the work tree, never committed and taken back at once (trialpatch.py: one line of src/world/outside.ts, so that the mesh of lianas.glb casts no shadow; nothing else). Main and round 2 were both drawn so, because main's vines throw shade too: noshade-p1.jpg and noshade-p2.jpg. That the trial took: the tool's light view (--diagnostic light, the sun alone on white) differs from the untried one in 55,216 pixels on round 2 and 47,904 on main.

| group (each pixel once, in this order) | the pair as handed in | both with no shadow of the vines |
| --- | --- | --- |
| inside the vines' outline (main's and round 2's shapes, grown 2 px) | 19,059 | 17,615 |
| on the boardwalk's own planks (round 1) | 491 | 491 |
| on the landing's wood | 2,973 | 19 (largest step 4) |
| inside the vines' outline mirrored in the water | 10,051 | 9,203 |
| on the bark of the landing's trunks | 13,022 | 10 (largest step 4) |
| on the bark of the boardwalk's trunks | 1,004 | 1 |
| elsewhere | 9,637 (9,547 right of x 960) | 90 (0 right of x 960; x 0 to 565, y 269 to 577) |
| sum | 56,237 | 27,429 |

Round 2 with no shadow against main as it stands: 69,710 differ, elsewhere 9,559: the shade of main's vines is still in main's panel, so that pair does not answer the question.

The cause of the 9,637, in one line: the fog's shafts and the water read the sun's shadow map (config/look.json, shadow.note: "it cuts the sun on surfaces and in the fog"), and the vines' shade in the lit mist at the right of the frame moved with their shape. It is shade, not noise and not another thing that moved.

The 90 that stay: at the left and the middle of the frame, low in the water. UNKNOWN what each is; they lie where the vines' mirror image is bent by the water's ripples outside the grown outline.

## The count in two parts (n4646, a)

With the light view of main and of round 2 (39,500 of its pixels differ) as the measure of where the sun's light changed:

| part | pixels | by more than 8 of 255 | where |
| --- | --- | --- | --- |
| the thing itself: vines 19,059, their mirror image 10,226, the boardwalk's planks 336 | 29,621 | 11,858 | x 0 to 1119, the upper half; the mirror image below it down to the frame's foot |
| their shade: the sun's light changed there | 26,306 | 7,335 | the landing's trunks 12,960 (x 276 to 1279); the landing's wood 2,822 (x 1020 to 1279, the right end of the dock); the boardwalk's trunks 1,004; water, mist and shafts 9,520 |
| neither | 310 | 17 | landing's wood 131 (largest step 3), landing's bark 62 (largest step 4), elsewhere 117 |

The 310 are counted with the light view's difference grown by 1 px. Grown by 2 px 186 stay, by 3 px 155, by 8 px 93 (5 of them by more than 8 of 255): most lie at the soft edge of a shade. UNKNOWN what the 93 are; the largest steps among them are in the 90 of the table above.

## (d) Other judged views

Round 2: crossing.test, causeway.test, gate.test, logrun.test, roots.test, heart.test: 0 pixels each (rough, against main). The shade reaches no other judged view.
