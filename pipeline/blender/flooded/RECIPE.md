# The stone of the flooded room: how its files are made again

## What a sheet would hold

Written Dec 5, 2026, 12:04 AM MT, by `walk_builder`, by the lead's note n2700 (Dec 4, 2026, 9:46 PM MT, point 5): "Put what a sheet would hold at the head of each room's RECIPE.md: the judged view and its tick, the parts and their rows, the gaps beside the picture. The kit's sheets are mine to add." It stands here, under the recipe of `scenes_far_builder`, whose words above are kept as they were. Nothing here is called approved or finished.

### The judged view

- View `flooded.test` of `config/showcase.json`: world/layout.json, the camera of S09, beside `S09`, in the state it names: the preset `flooded` at tick 0.
- The unit's pictures (`units.flooded.keys`): `S09`, `S10`, `T-I`.
- Drawn with `npm run build`, then `npm run still -- --scene world --view flooded.test --out <png>` (the film tier), then `npm run compare -- --view flooded.test --still <png>`: the still beside the picture, unmarked.

### The parts and their rows

`src/scenes/flooded/parts.json` holds 57 rows. 50 name a made file, which the page draws: 22 of `scenes_far_builder` (they read built by its script) and 28 of `walk_builder`'s takes 1 to 26, which read `stand-in`: a row's word changes on the lead's word only. 7 are drawn grey.

| Row | Made file (full set) | Triangles |
|---|---|---|
| Carved head on the right wall, far (ring half in the water) | `carved-head-on-the-right-wall-far-ring-half-in-the-water.glb` | 4,278 |
| Carved head on the right wall, near (no ring) | `carved-head-on-the-right-wall-near-no-ring.glb` | 5,188 |
| Floor of the deep pool, far part | `floor-of-the-deep-pool-far-part.glb` | 412 |
| Floor of the deep pool, main part | `floor-of-the-deep-pool-main-part.glb` | 1,548 |
| Kerb along the back ledge | `kerb-along-the-back-ledge.glb` | 328 |
| Kerb along the landing | `kerb-along-the-landing.glb` | 1,008 |
| Kerb along the right ledge | `kerb-along-the-right-ledge.glb` | 1,618 |
| Kerb along the widened left end, front | `kerb-along-the-widened-left-end-front.glb` | 654 |
| Kerb along the widened left end, side | `kerb-along-the-widened-left-end-side.glb` | 600 |
| Left wall, above the doorway | `left-wall-above-the-doorway.glb` | 1,180 |
| Left wall, beyond the doorway | `left-wall-beyond-the-doorway.glb` | 5,034 |
| Left wall, near part | `left-wall-near-part.glb` | 9,968 |
| Pale roots on the floor under the water | `pale-roots-on-the-floor-under-the-water.glb` | 2,520 |
| Right wall | `right-wall.glb` | 10,876 |
| Ring head under the surface, in the pool | `ring-head-under-the-surface-in-the-pool.glb` | 9,690 |
| Ring under the surface | `ring-under-the-surface.glb` | 560 |
| Ring, back wall left head | `ring-back-wall-left-head.glb` | 560 |
| Ring, back wall right head | `ring-back-wall-right-head.glb` | 560 |
| Ring, right wall far head (half in the water) | `ring-right-wall-far-head-half-in-the-water.glb` | 560 |
| Roof slabs, back left edge | `roof-slabs-back-left-edge.glb` | 4,104 |
| Sunken boulder or broken piece | `sunken-boulder-or-broken-piece.glb` | 160 |
| Sunken head, pitted, on its side | `sunken-head-pitted-on-its-side.glb` | 10,440 |
| Sunken head, toppled, wrapped in roots | `sunken-head-toppled-wrapped-in-roots.glb` | 18,524 |
| Sunken plank | `sunken-plank.glb` | 162 |
| Wading ledge: along the right wall | `wading-ledge-along-the-right-wall.glb` | 1,258 |
| Wading ledge: back ledge widened at the left end to the side doorway | `wading-ledge-back-ledge-widened-at-the-left-end-to-the-side-doorway.glb` | 428 |
| Wading ledge: in front of the back wall | `wading-ledge-in-front-of-the-back-wall.glb` | 1,342 |
| Wading ledge: landing at the foot of the stair | `wading-ledge-landing-at-the-foot-of-the-stair.glb` | 910 |

Drawn grey: Water of the flooded room; Carved head on the back wall, left (ring); Carved head on the back wall, middle (no ring); Carved head on the back wall, right (ring); Floor joined where the layout lists none, 1; Floor joined where the layout lists none, 2; Floor joined where the layout lists none, 3.

The back wall is plain stone. Its ray and its three carved heads are not made: that step is stopped until the lead's word (n2650, n2700 point 4, n2880 point 4). The two heads on the right wall are built from take 2 (n2880, point 4).

### The gaps beside the picture

Looks (the lead's note n2770, point 1: small copies, unmarked): `looks/take1-frame-of-the-page-film-flooded-test-on-091780c8.webp`, the page's still of `walk_builder`'s take 1 at the film tier, at half its size.

Take 26 of `walk_builder` (Dec 6, 2026, 4:27 AM MT; the still drawn on `87f21111`, view `flooded.test`, film tier, 653.77 s, sha256 `99a813f7...`; `looks/take26-frame-of-the-page-film-flooded-test-on-87f21111.webp`), beside S09, by eye, unmarked, the three largest in one line: (1) the near head of the right wall reads as a pale face now (a brow, a nose, lips, an ear), but its tone is a hard patchwork of pale and dark as of camouflage where S09's is one pale grey with green runs and dark hollows, its lids are shut slits where S09's eyes are carved open, and a block stands under its chin like the foot of a bust where S09's head grows out of the wall; the far head is still a dark lump; (2) the side walls' stones are flat-faced with thin joints and knocked-off corners, but clean and smooth as cut clay, where S09's are rough hewn, stained and mossed in their joints (the corners and the skin are this bake's; the stains and the moss are the look's sheet over the masks); the roots that hang at the right wall are bright orange cords where S09's are thin and pale; (3) the room is far darker than S09 and its water a dark mirror with hard orange faces at the lower right, where S09's water glows amber over pale roots and a plank on the pool's floor (the light and the water are the look's; the pool is 2 m deep by the layout). The three plain slabs of the back wall are the stopped step (n2700, n2880, n2930) and no part of this line; the pale face at the doorway's foot is the look's to mend (STATED by `look_builder`, 2:17 AM MT). Nothing here is called approved or finished; the rows read stand-in.

Take 25 of `walk_builder` (Dec 6, 2026, 3:03 AM MT; the still drawn on `0a46e782`, view `flooded.test`, film tier, 660.28 s, sha256 `af7c134b...`; `looks/take25-frame-of-the-page-film-flooded-test-on-0a46e782.webp`), beside S09, by eye, unmarked, the three largest in one line: (1) the side walls are flat-faced blocks with thin joints now, the knobs of take 24 gone, but clean and smooth as cut clay and of one dull brown, where S09's stones are rough hewn, chipped at their edges, stained, and mossed in their joints (the hewn skin and the chips are this bake's to mend; the stains and the moss are the look's sheet over the masks); (2) the near head is near black with a few pale flecks, its brow like a cap's edge and its neck hanging free under it, where S09's is pale grey, pitted and streaked, with heavy lids and long ears; (3) the water is dark, no root is to be seen on the floor under it, and hard-edged bright orange faces stand at the frame's lower right, where S09's water glows amber over pale roots (the water and its light are the look's). The three plain slabs of the back wall are the stopped step (n2700, n2880, n2930) and no part of this line; the pale face at the doorway's foot is the sheet at the room's water height that the look's branch already mends (STATED by `look_builder`, 2:17 AM MT). Nothing here is called approved or finished; the rows read stand-in.

Take 24 of `walk_builder` (Dec 6, 2026, 2:22 AM MT; the still drawn on `8651aa6d`, view `flooded.test`, film tier, 650.54 s, sha256 `13971c10...`; `looks/take24-frame-of-the-page-film-flooded-test-on-8651aa6d.webp`), beside S09, by eye, unmarked, the three largest in one line: (1) the three heads of the back wall are flat pale slabs with green rings (stopped by the lead's note n2930; not touched); (2) the room stays far darker than S09 and its walls are flat smooth brown faces with thin dark joints, where S09's blocks are rough, chipped and green with moss: the stones' own tone of this take is hardly to be seen in the page beside take 23 (the mottle that shows is the look's; the light is the look's; the flat faces are mine); (3) a fault this take made, mine: the moss cushions in the joints of the left wall's near part read as dark faceted knobs standing out of the wall, nothing like S09's flat green moss; they are taken back in the next take. The near head is a little paler and mottled by its tone, but still a dark shape whose brow sits on it like a cap, its eyes not to be read, with a handful of hard bright flecks on its cheek, where S09's head is pale all over with soft grey patches and one green streak (the flecks stand in take 23's still as well: they are not this take's tone; READ from `config/look.json`, they are the specks of lichen of the head's surface, `causeway-head-stone-pitted-with-lichen`, whose colour is near black: the look's). Nothing here is called approved or finished; the rows read stand-in.

Take 23 of `walk_builder` (Dec 6, 2026, 1:09 AM MT; the still drawn on `04968559`, view `flooded.test`, film tier, 644.69 s, sha256 `7c046858...`; `looks/take23-frame-of-the-page-film-flooded-test-on-04968559.webp`), beside S09, by eye, unmarked, the three largest in one line: (1) the three heads of the back wall are flat pale slabs with green rings (stopped by the lead's note n2930; not touched); (2) the room stays far darker than S09: the right wall's near head now has its face turned to the viewer with a brow, shut lids and a mouth to be read, but it stands in the dark as a dull brown shape, where S09's is pale, lit, chipped and streaked green, and it is still a face on a neck where S09's is a whole round head whose crown runs back into the wall (the light and the colour are the look's; the shape is mine); (3) the doorway's frame is now a stepped moulding of four bands up the jamb and over the lintel, as S09's is, but lower and plainer over the door than S09's heavy head piece, and the side walls, though their joints are wider now, are still flat clean blocks with no moss and no wet streaks, and the water a dark mirror where S09's is clear brown with pale roots lit on the pool's floor (water and material are the look's and the engine's). The pale flat patch low at the left is the side passage's water sheet, the look's to mend (named to it). Nothing here is called approved or finished; the rows read stand-in.

Take 22 of `walk_builder` (Dec 5, 2026, 11:54 PM MT; the still drawn on `513aa4b6`, view `flooded.test`, film tier, 644.63 s, sha256 `de55ebc9...`; `looks/take22-frame-of-the-page-film-flooded-test-on-513aa4b6.webp`), beside S09, by eye, unmarked, the three largest in one line: (1) the three heads of the back wall are flat pale slabs with green rings (stopped by the lead's note n2930; not touched); (2) the right wall's near head now stands out of the wall as one whole round head on a short neck, turned to the viewer as S09's is, but it is dark and smooth with its face hard to read, where S09's is pale, lit, chipped and mossy with lidded eyes (the light is the look's; chips and lids are mine), and the far one is a small dark lump at the water (it keeps to its box, the lead's note n2940); (3) roots now hang through the roof's hole into the ray as S09's do, but the room stays far darker than S09, its walls flat clean blocks with thin joints, no moss and no wet streaks, and its water a dark mirror where S09's is clear brown with pale roots lit on the pool's floor (light, water and material are the look's and the engine's). The water weed and the fallen heads lie under the water and change no pixel of this view. Nothing here is called approved or finished; the rows read stand-in.

Take 21 of `walk_builder` (Dec 5, 2026, 10:20 PM MT; takes 20 and 21; the still drawn on `2f4e91e2`, view `flooded.test`, film tier, 641.43 s, sha256 `ce63ef73...`; `looks/take21-frame-of-the-page-film-flooded-test-on-2f4e91e2.webp`), beside S09, by eye, unmarked, the three largest in one line: (1) the three heads of the back wall are flat pale slabs with green rings (stopped by the lead's note n2930; not touched); (2) the right wall's near head now stands as a head on a neck with its profile toward the room, but it is a dark shape in shadow with no feature to be read, where S09's is pale, lit, cracked and mossy and turned to the viewer, and the far one is a small dark lump (the light is the look's; the far head keeps to its box, the lead's note n2940); (3) the hanging roots are now red-brown and longer and read as S09's do, but only on the right wall and at the left wall's top: the room stays far darker than S09, its walls flat clean blocks with no moss, no wet streaks and no roots lit under the water (light and material are the look's). The toppled head lies under the water and changes no pixel of this view. Nothing here is called approved or finished; the rows read stand-in.

Take 19 of `walk_builder` (Dec 5, 2026, 8:58 PM MT; takes 18 and 19; the still drawn on `3602c5d6`, view `flooded.test`, film tier, 641.70 s, sha256 `0c8a2701...`; `looks/take19-frame-of-the-page-film-flooded-test-on-3602c5d6.webp`), beside S09, by eye, unmarked, the three largest in one line: (1) the three heads of the back wall are flat pale slabs with green rings (stopped by the lead's note n2930; not touched); (2) the right wall's near head is a broad dark mask seen side on and high, where S09's is a pale whole head turned to the viewer, with a neck, and the far one is a small dark lump with no ring in its mouth (the ring is the layout's, the lead's note n3043); the cracks of take 19 do not show at this size; (3) the hanging roots now stand in bunches on the right wall and read as roots, but they are pale threads on a dark wall where S09's are dark and tangled, and the room stays far darker than S09, its walls flat blocks with no moss and no roots lit under the water (light and material are the look's). The toppled head lies under the water and changes no pixel of this view. Nothing here is called approved or finished; the rows read stand-in.

Take 17 of `walk_builder` (Dec 5, 2026, 7:42 PM MT; takes 16 and 17; the still drawn on `7e77efa6`, view `flooded.test`, film tier, 637.46 s, sha256 `cf0dbf85...`; `looks/take17-frame-of-the-page-film-flooded-test-on-7e77efa6.webp`), beside S09, by eye, unmarked, the three largest in one line: (1) the three heads of the back wall are flat pale slabs with green rings (stopped by the lead's note n2930; not touched); (2) thin roots now hang down the right wall and the left, but they are few, pale and straight, where S09's are many, dark and tangled, and with them the room stays far darker than S09, its walls flat blocks with no moss and no roots lit under the water (light and material are the look's); (3) the right wall's two heads stand as dark masses in shade with no neck, crack or moss to be seen, the far one a small lump with no ring in its mouth, where S09's are pale lit busts (the ring is the layout's, the lead's note n3043). The toppled head lies under the water and changes no pixel of this view. Nothing here is called approved or finished; the rows read stand-in.

Take 15 of `walk_builder` (Dec 5, 2026, 6:18 PM MT; the lead's note n3044; the still drawn on `8dc50039`, view `flooded.test`, film tier, 642.67 s, sha256 `b9f66d23...`; `looks/take15-frame-of-the-page-film-flooded-test-on-8dc50039.webp`), beside S09, by eye, unmarked, the three largest in one line: (1) the near head of the right wall is a face again, with brow, nose and lips, but it and the far one stand as dark green masses in shade, where S09's are pale lit stone, cracked and mossed (light and material are the look's); the far one is small and shows no face at this distance; (2) the room is far darker than S09, no roots hang down its walls and none lie lit under the water; (3) the three heads of the back wall are flat pale slabs with green rings (stopped by the lead's note n2930; not touched). The toppled head lies under the water and changes no pixel of this view; its roots' knots were seen only in a working look in the modelling program, never a frame of the page. Nothing here is called approved or finished; the rows read stand-in.

Take 14 of `walk_builder` (Dec 5, 2026, 5:08 PM MT; the lead's note n3043; `looks/take14-from-S09s-place-a-working-look-in-the-modelling-program.webp`: a working look in the modelling program from S09's own place, never a frame of the page; no still of `flooded.test` was drawn on this take), beside S09, by eye, unmarked, the three largest in one line: (1) the near head of the right wall reads as a hood: its brow hangs over the face and hides the eye, where S09's is a broad head with a cut eye, a strong nose and a full ear; (2) both heads are smooth, with no crack, chip or moss, and the far one is small beside S09's, which stands as large as its neighbours; (3) neither has the block of a neck behind it by which S09's heads grow out of the wall. Nothing here is called approved or finished; the rows read stand-in.

Take 13 of `walk_builder` (Dec 5, 2026, 4:07 PM MT; the lead's note n3043; `looks/take13-toppled-head-a-working-look-in-the-modelling-program.webp`: a working look in the modelling program, never a frame of the page: the toppled head lies under the water and changes no pixel of `flooded.test`), beside S10, by eye, unmarked, the three largest in one line: (1) the head has a band over its brow and a deeper face now, but it is still a smooth long loaf with a pipe for a neck: S10's is a broad block of a head, cracked, chipped at its edges and broken off at the neck; (2) its eye is a soft lump where S10's is a deep-cut lidded eye under a sharp brow, and its nose and lips are swellings with no cut edge; (3) the roots are smooth pale hoses that stand off it in one sheaf where S10's are gnarled, dark and mossed, fork over the stone and grip it, with weed about its foot. Nothing here is called approved or finished.

Take 12 of `walk_builder` (Dec 5, 2026, 2:44 PM MT; the lead's note n3040; `looks/take12-toppled-head-a-working-look-in-the-modelling-program.webp`: a working look in the modelling program, never a frame of the page: the toppled head lies under the water and changes no pixel of `flooded.test`), beside S10, by eye, unmarked, the three largest in one line: (1) the head has a neck now but no band over its crown: S10's is squared at both ends, with a flat block over the brow, and three tries at that block stood as a box on the head; (2) its face is soft and shallow where S10's has a deep-cut lidded eye, a broad nose and full lips, and the stone is smooth where S10's is cracked, chipped and mossed; (3) the roots are smooth pale hoses laid over it where S10's are gnarled, dark, mossed, and grip the stone, with weed about its foot. Nothing here is called approved or finished.

Takes 10 and 11 of `walk_builder` (Dec 5, 2026, 12:22 PM MT; the lead's note n3030, A, points 2 and 4). Both change the toppled head alone, which lies under the water: by what take 8 MEASURED, no pixel of the judged view `flooded.test` changes with it, and no still of the page is drawn for them. Two working looks in the modelling program, neither a frame of the page: `looks/take11-toppled-head-a-working-look-in-the-modelling-program.webp` and `looks/take11-scratch-camera-at-S10s-place-a-working-look-in-the-modelling-program.webp`, the second from a scratch camera at S10's place (the layout's second camera of the room, read by code), grey, with one lamp over the eye, no water and no surface of the look. The toppled head beside S10, by eye, unmarked, the three largest in one line: (1) it reads as a low round lump where S10's is a long head from a flat band over its brow to a squared neck; (2) the roots are smooth even hoses, one of them standing off into the water as a strap, where S10's are gnarled, grip the stone and carry moss and grass; (3) the face is soft: eye, nose and lips are shallow swells where S10's are cut deep and sharp. From S10's place, by the layout's places: the toppled head lies at the bottom edge, its box's centre 3.03 m from the eye, and the pool's ring head under the eye, 1.86 m off (both MEASURED from the layout), with its ring at its brow, where S10 has the first in the middle distance and the second at the right edge with its ring in its mouth; the pitted head and the small round head are out of the frame. Named to the lead; no solid moves.

Takes 8 and 9 of `walk_builder` (Dec 5, 2026, 9:37 AM MT; the lead's note n3010, point 5). The page's still of `flooded.test` at the film tier, drawn on `aab4d7b5` with take 8 in it, has the sha256 of take 6's still, `d10fe523...` (MEASURED): the toppled head and the pool's ring head lie under the water and no pixel of the judged view changes with them, so the gaps of take 6 below stand as they are. `views` holds no view under the water; the two are judged by working looks in the modelling program, never frames of the page. UNKNOWN until a still is drawn on it: what take 9's far head of the right wall changes in the view.

`looks/take9-toppled-head-a-working-look-in-the-modelling-program.webp` (the head alone, from before its face; `looks/take8-toppled-head-a-working-look-in-the-modelling-program.webp` from over its crown) beside S10, the three largest in one line: (1) the roots are smooth even tubes that span the face and end plainly, where S10's fork, cling to the stone and trail off in fine hanging ends and weed; (2) the face reads now (brow, two lidded eyes, nose, lips) but soft and shallow, a flattened oval with a slab ear on top and no neck, where S10's is a deep-cut long head with a broken neck; (3) no moss tufts, silt or weed lie on it. Smaller than before: no cage of hoops; a few roots come bundled over the crown and run along the head, two come down across the face, and its crown lies as S10's does.

`looks/take8-ring-head-a-working-look-in-the-modelling-program.webp` (the pool's ring head) and `looks/take9-far-ring-head-a-working-look-in-the-modelling-program.webp` (the far head of the right wall) beside T-I, the three largest in one line: (1) T-I's head holds its ring in its open round mouth and has a spiral on its brow, the built heads have their rings where the layout places them (over the brow; under the chin) and shut or shallow mouths; (2) the eyes are open now, each a ringed ball in one raised rim, but round like goggles and stepped at the cells' size, where T-I's are almond-shaped with sharp lids under slanted brows; (3) the heads are narrow ovals with slab ears, where T-I's is a broad skull with small ears (the boxes are 0.5 m and 0.8 m wide).

Earlier, kept for the record: Take 6 of `walk_builder` (Dec 5, 2026, 7:29 AM MT, the still drawn on `24de1ccd`, which holds `agent/look` at `9de8d1ab`; sha256 `d10fe523...`; `looks/take6-frame-of-the-page-film-flooded-test-on-24de1ccd.webp`, at half its size), beside S09, by eye, unmarked, the three largest in one line: (1) the two heads of the right wall are dark masses in shadow, the near one a broad lump with pale flecks and no face that reads, the far one nearly black, where S09's are pale, lit, whole faces; (2) the back wall holds three pale cards with rings (stopped) in a dark room under one broad flat beam, where S09 has three carved heads, a narrow bright shaft and a lit amber pool with roots on it (the light and the water are the look's); (3) the door frame reads as stepped bands now, but dark and shallow beside S09's deep moulded jambs and lintel, and the walls are smooth and dry where S09's are mossy and wet.

Earlier, kept for the record: Under the water, working looks in the modelling program, never frames of the page (the ring head and the toppled head are not seen from `flooded.test`): `looks/take7-ring-head-a-working-look-in-the-modelling-program.webp` beside T-I, the three largest in one line: (1) T-I's head holds its ring in its open mouth and has a spiral cut on its brow, the built head has its ring over its brow (the layout's note) and no spiral; (2) the built head is narrower than T-I's broad round head (its box is 0.5 m wide and 0.7 m deep) and its ears are plain slabs; (3) its eyes are open with ball, ring and pupil but small and soft beside T-I's deep-cut lids. `looks/take6-toppled-head-a-working-look-in-the-modelling-program.webp` beside S10, the three largest in one line: (1) S10's toppled head shows its whole face, and no face reads on the built one from the working look's place; (2) its roots are an even cage of smooth strands where S10's are a few thick roots that grip it and trail off with weed; (3) no moss, silt or weed lies on it.

Earlier, kept for the record: Take 5 of `walk_builder` (Dec 5, 2026, 5:08 AM MT, the still drawn on `2058a172`, green by its four, which holds `agent/look` at `2535bb07`; sha256 `5af634a2...`; `looks/take5-frame-of-the-page-film-flooded-test-on-2058a172.webp`, at half its size; `looks/take5-near-wall-head-a-working-look-in-the-modelling-program.webp`, a working look in the modelling program at the near head of the right wall, never a frame of the page), the three largest, by eye, side by side, unmarked:

1. The heads. The near head of the right wall stands out of the wall now and fills the right edge as S09's does, but it is a dark green-black mass with pale flecks: no face reads on it in this light, and it reads broader and flatter than S09's pale, lit, cracked head with its brow, nose and mouth. The far head of the right wall stays a shallow dark mask in its box, with its ring seen edge-on as a thin pale arc (S09: a whole head that stands out, its ring at the water). The three on the back wall are pale cards (stopped), two of them with a green ring low on the card (S09: rings in the mouths of the first and third heads).
2. Water and beam, the look's: the pool's floor shows through in amber at the front right now, but the middle is dark and the plank, the roots, the fallen heads and the ring head with its open eyes are not seen from this view (S09: lit amber water with the slab and the pale roots under the ray). The beam is one broad band from the upper left across the whole frame to the right ledge (S09: a narrow ray from the roof hole to the pool's middle).
3. The walls and the doorway: the frame about the left doorway is there as two bands, but in the same dark stone as the wall and without S09's deep moulded steps; a pale unlit slab stands at the left edge by the landing; the blocks are dark and even, without moss, wet runs or hanging roots.

Earlier, kept for the record: Take 4 of `walk_builder` with the look's water and beam (Dec 5, 2026, 2:50 AM MT, the still drawn on `b78f6b32`, which holds `agent/look` at `73604bb3`; sha256 `1ea3d1b5...`; `looks/take4-frame-of-the-page-film-flooded-test-on-b78f6b32.webp`, at half its size), the three largest, by eye, side by side, unmarked:

1. The water is a dark mirror now, near black, with a faint amber: it mirrors the back wall, but nothing is seen through it, so the plank, the roots, the fallen heads and the ring head on the pool's floor stay unseen (S09: clear, lit amber water with the slab and the pale roots seen through it under the ray). The warm beam is there, but as one broad band that crosses the frame from the upper left to the right ledge (S09: a narrow ray from the roof hole down to the pool's middle). Water and beam are the look's.
2. The heads: the two on the right wall are shallow dark masks flat on the wall, inside their 0.35 m boxes (S09: whole pale heads with necks that stand far out, with green runs, lit); asked of the lead. The far one has no ring; no ring is built. The three on the back wall are pale cards (stopped).
3. The walls: dark, even blocks without moss, wet runs or hanging roots; no moulded frame round the doorway at the left (no thing of the layout); a pale unlit slab stands at the left edge by the landing.

Newer looks: `looks/take2-frame-of-the-page-film-flooded-test-on-4a1ada5e.webp`, the page's still of take 2 at the film tier, at half its size; `looks/take3-fallen-heads-a-working-look-in-the-modelling-program.webp`, a working look in the modelling program at take 3's two fallen heads on the pool's floor, never a frame of the page; `looks/take4-ring-head-a-working-look-in-the-modelling-program.webp`, the same kind of look at take 4's ring head in the pool, from its side.

Take 2 of `walk_builder` (Dec 5, 2026, 1:42 AM MT, the still drawn on `4a1ada5e`, sha256 `5427d9c1...`), the three largest, by eye, side by side, unmarked:

1. The water is a flat, matt, sand-coloured sheet that hides all under it: the plank, the broken piece, the pale roots and the two fallen heads of takes 2 and 3 lie on the pool's floor and are not seen (S09: clear amber water, the slab and the roots seen through it, the walls and heads mirrored). The water is the look's (its line of Dec 5, 2026, 12:58 AM MT: the amber, the mirror and the light under the roof hole are its own, open, not begun).
2. The two heads on the right wall are there now, but as shallow dark masks that lie flat on the wall inside their 0.35 m boxes; S09's are whole round heads with necks that stand far out of the wall, pale grey with green runs, lit from the roof hole. Asked of the lead (Dec 5, 2026, 1:24 AM MT): may they leave their boxes toward the room. The far one's ring is not built (no surface of green bronze in `config/look.json`). The three on the back wall are pale cards: that step is stopped.
3. No ray from the roof hole and no warm pool under it (a white square lies on the water); the walls are dark, even blocks with no moss, no wet runs and no hanging roots; no moulded frame round the doorway at the left (no thing of the layout).

Take 1 of `walk_builder` (Dec 5, 2026, 12:21 AM MT, the still drawn on `091780c8`, sha256 `084fb7b8...`), the three largest, by eye, side by side, unmarked:

1. The water is a flat, matt, pale sheet: no clear amber water, no mirror of the walls and the heads, no rings on it, nothing seen under it (S09: the sunken slab, the roots on the pool's floor).
2. No ray from the roof hole and no warm pool of light under it: a white square lies on the water instead, and the room is lit even and dim. The ray is stopped until the lead's word; the light is the look's.
3. The five carved heads are pale boxes (the three on the back wall are stopped; the two on the right wall are asked of the lead, Dec 5, 2026, 12:22 AM MT); no moulded frame round the doorway at the left, no hanging roots, no moss or wet runs on the walls.

Written Dec 4, 2026, 1:41 PM MT, by `scenes_far_builder`. `kit/06-ASSETS.md`, Built assets, Recipes: "The script is the recipe."

First built for take 37 of the hall of roots (the lead's note n2482 of Dec 4, 2026, 1:35 PM MT, points 1 and 2): the stair mouth and what stands behind the hall's way on, in stone. The rest of the room is not built yet.

## Where the script lies

The script imports `bpy`, so it is not on this branch. It lies on the branch `agent/scenes-far-bake`, which is never merged into `main`:

- branch `agent/scenes-far-bake`, commit `7fc82198` (take 1, handed in Dec 4, 2026, 1:41 PM MT)
- `pipeline/blender/flooded/build.py`: runs the hall's script, `pipeline/blender/roots/build.py`, as a file of this folder; that script builds the unit whose folder its file lies in
- `pipeline/blender/flooded/shapes.json`: `only`, the names of the layout's solids that are built; `stone`, the hall's numbers for its blocks, without its growth in the joints; `stone.plain`, the solids laid as one plain box (the steps, the far door, a wall thinner than 0.05 m); `tiers`, the two sets

## What it reads

`config/showcase.json` (the seed, the paths of the layout, the inventory and the look file, the tiers' names), `world/layout.json` (the room's area and its solids), `world/inventory.json`, `config/look.json` (the names of its surfaces only). No picture is read.

## The command

Blender 4.5.17 LTS for Linux (`blender-4.5.17-linux-x64.tar.xz`), unpacked outside the repo. On the bake branch:

```
blender -b --python pipeline/blender/flooded/build.py -- --out <folder>
```

## What it writes

- `models.json` and, under `rough/`, the smaller set's `models.json`: the table. Each file with its part, its material names, its triangles, its bytes and its sha256.
- 22 files of binary glTF 2.0 a set, each a thing of the layout under its own name, in the frame of `world/layout.json`, metres, +y up, standing at its place with no pose. Nothing stands past its layout's box.

## What this file is not

A shape with no surface of its own: the surfaces, the light and the fog are `look_builder`'s.

## Take 1 of `walk_builder` (Dec 5, 2026, 12:04 AM MT)

- branch `agent/walk-rooms-bake`, commit `69ac9396`; the same command as above, in that branch's tree.
- What changed: `shapes.json` only: `only` names 16 solids more; the ten steps are named one by one in `stone.plain.names`; `stone.faces` holds a row for the ledges, the kerbs, the left wall's pieces, the right wall and the roof's back left edge.
- 38 files: 22 the same bytes as `scenes_far_builder`'s in both sets (MEASURED), 16 made anew. The full set 45,756 triangles and 2,511,452 bytes, the smaller set 29,362 triangles and 1,796,248 bytes. No made file stands more than 0.013 m out of its thing's box (MEASURED; written first as 0.012 m, mended Dec 5, 2026, with take 2).

## Take 2 of `walk_builder` (Dec 5, 2026, 1:24 AM MT)

- branch `agent/walk-rooms-bake`, commit `745f6c6e`; the same command as above, in that branch's tree.
- What changed: `build.py` runs the hall's script as before and hands it the room's things between its stone and its writing (`shapes.json`, `things`), with the side room's writers of strands and faces: `things.blocks` (the sunken plank, the sunken broken piece of stone, one worn block each), `things.roots` (the pale roots on the pool's floor: tapering strands that fork), `things.heads` (the two carved heads on the right wall: each a relief that stands out of the wall's face inside its own box, a bald head with brow, closed eyes, nose, lips, chin and ears, worn and pitted, with green runs in its masks; the far one broader, its mouth open; and the two fallen heads on the pool's floor, of the same making, each lying on its back along its box's long way, face up). The heads take the look's `causeway-head-stone-pitted-with-lichen`: the layout and the inventory give them no surface of their own, and S09's heads are paler than the wall behind them; the builder's choice, by eye. The face's proportions stand in `relief` of `build.py`; what a head has of its own (how wide, how far the dome, the brow, the nose, the lips, the chin and the ears stand out, how wide the mouth opens, its wear and its pits) stands in `shapes.json`.
- 45 files. The full set 58,134 triangles and 3,003,052 bytes, the smaller set 32,400 triangles and 1,942,956 bytes. 7 files new, 38 the same bytes as take 1 (MEASURED).
- Not built: the back wall's ray and its three heads (stopped); the four rings (the look names no surface for their green bronze), the ring head under the surface, the roots round the toppled head; the second fallen head lies face up and not on its side; the water's sheet (the look's drawing, `src/world/outside.ts`).
- MEASURED from the baked files: no file of this take stands more than 0.0062 m out of its thing's box (the broken piece of stone); the two heads on the right wall stand 0.32 m and 0.34 m out of the wall's face, inside their boxes of 0.35 m. Of the files as they were, `roof-slabs-main.glb` stands 0.013 m out of its box: take 1's line below said 0.012 m for every file, which was 0.001 m short.
- Every row of these takes stays `stand-in` and names its made files.

## Take 3 of `walk_builder` (Dec 5, 2026, 1:42 AM MT)

- branch `agent/walk-rooms-bake`, commit `22fabd68`; the same command as above, in that branch's tree.
- What changed: `things.heads`, the fourth entry, `lies` `side`: the second fallen head lies on its side, as the layout names it ("Sunken head, pitted, on its side"): its face looks along the pool's floor toward the near end (+z), its crown along its box's long way; it stands half of the box's short way out of the box's far face. Inside its box (MEASURED). Its back is open: seen from the far wall, under the water, the back of a shell would show.
- 45 files. The full set 57,646 triangles and 2,985,112 bytes, the smaller set 32,302 triangles and 1,939,004 bytes. 1 file new, 44 the same bytes as take 2 (MEASURED).
- Seen so far only as a working look in the modelling program, never as a frame of the page: from above, a head in profile on the pool's floor beside the plank and the pale roots.
- Not built: the back wall's ray and its three heads (stopped); the four rings; the ring head under the surface; the roots that wrap the toppled head; the water's sheet (the look's drawing).
- Every row of these takes stays `stand-in` and names its made files.

## Take 4 of `walk_builder` (Dec 5, 2026, 2:30 AM MT)

- branch `agent/walk-rooms-bake`, commit `a865788b`; the same command as above, in that branch's tree.
- What changed, beside S10 and T-I (the unit's pictures of what lies under the water): `things.heads` gets a fifth entry, the ring head that stands in the pool (`faces`: the way its face looks; `back01`: the share of its depth that is the back of the head, a plain dome behind the face's plane; `up01`: the head at its box's upper end; `plinth`: one worn block under it); the toppled head gets `wraps`, the roots that ride over it from one side of its box to the other; the head on its side gets its back (`back01`). The ring head stands in the pool and is no head of the back wall; the back wall's three stay stopped.
- 46 files. The full set 63,616 triangles and 3,231,700 bytes, the smaller set 33,802 triangles and 2,013,288 bytes. 3 files new, 43 the same bytes as take 3 (MEASURED).
- Seen so far only as a working look in the modelling program, never as a frame of the page.
- Not built: the back wall's ray and its three heads (stopped); the four rings (the look names a surface for them on its next head, its line of Dec 5, 2026, 1:45 AM MT); the water's sheet (the look's drawing). The ring head's eyes are shut like the wall heads'; T-I's are open.
- Every row of these takes stays `stand-in` and names its made files.

## Take 5 of `walk_builder` (Dec 5, 2026, 3:52 AM MT)

- branch `agent/walk-rooms-bake`, commit `4069e4df`; the same command as above, in that branch's tree.
- On the lead's note n2930 of Dec 5, 2026, 3:36 AM MT (points 3, 5 and 6), beside S09, S10 and T-I.
- The near head of the right wall (`things.heads`, `out`) stands out of its 0.35 m box toward the room: 0.2996 m at its brow (MEASURED from the baked file; `units.flooded.build.leavesM` holds 0.301 m for it). It leaves its box only over the walker: its lowest point outside the box lies 2.120 m over the ledge's floor (MEASURED), and `units.flooded.build.leavesOverEyeM` (0.4 m over the eye of world/layout.json, 2.05 m over the floor) is the least it may be. Below that the ledge keeps its clear width of 0.9 m from the pool's keep-out line (world/layout.json: `ledge.clear_past_right_wall_heads_m`), held by `src/scenes/flooded/made.test.ts`. world/layout.json is not changed; the box stays the walk's solid.
- The far head of the right wall keeps to its box: its box's top lies 0.3 m over the walker's eye, so the whole of it stands at heights a walker has, where the ledge's clear width is the ruled 0.9 m with the head 0.35 m proud. Standing out there would make the walker's way narrower. An open point for the lead.
- The four rings (`things.rings`): each a round ring 0.3 across and 0.05 thick, as the layout has it, hanging upright with its flat toward the way the layout pulls it, in `green-bronze-ring`. Each is one file with no node that moves; the page moves it by what its stand-in is moved (`src/scenes/flooded/made.ts`), as it moves the far door's block. An upright ring stands 0.125 m out of the layout's flat box, inside `proudM`. The two rings before the back wall hang before grey stand-ins: the back wall's heads stay stopped.
- The ring head's eyes are open (`eyes`): the ball of the eye between two lids, a ring cut round the pupil, the pupil sunk, as T-I has them. Its cells are 0.01 m.
- The toppled head lies on its side (`lies: side`), a whole head with its back, the roots over it, as S10 has it.
- Dressing, no thing of the layout and no row (`things.frames`): the frame about the doorway in the left wall, as S09 shows it at the left: two bands of worn blocks on each jamb and over the doorway's head, the outer 0.24 m wide and 0.06 m proud of the wall's face, the inner 0.1 m wide and 0.11 m proud, built into the files of the three parts of the left wall (near part, beyond the doorway, above the doorway). They lie beside the opening and over it, never in it: the doorway keeps its 1.2 m by 2.7 m.
- 50 files. The full set 75,980 triangles and 3,719,384 bytes, the smaller set 35,882 triangles and 2,129,072 bytes. 10 files new or changed, 40 the same bytes as take 4 (MEASURED).
- Seen so far only as working looks in the modelling program, never as a frame of the page.
- Not built: the back wall's ray and its three heads (stopped); the water's sheet (the look's drawing).
- Every row of these takes stays `stand-in` and names its made files.

## Take 6 of `walk_builder` (Dec 5, 2026, 7:07 AM MT)

- branch `agent/walk-rooms-bake`, commit `ecffabfb`; the same command as above, in that branch's tree.
- On the lead's note n2940 of Dec 5, 2026, 6:01 AM MT (point 5: n2930's list, top first), beside T-I, S10 and S09. Numbers in `shapes.json` only; no line of the bake's code changes.
- The ring head's eyes (`things.heads`, `eyes`): larger and wider open, the ring farther out, wider and cut deeper, the pupil wider and deeper. In take 5 the ring and the pupil were narrower than one 0.01 m cell and came out as lumps.
- The toppled head (`wraps`): twelve thin roots (0.016 to 0.03 m) that lie closer on the stone, with more slant and wave, in the place of seven thick bands that stood off it.
- The frame about the left doorway (`things.frames`, dressing, no thing of the layout and no row): three steps, 0.30, 0.19 and 0.09 m wide and 0.05, 0.09 and 0.13 m proud of the wall's face. The farthest any of the three wall files stands out of its box is 0.138 m (MEASURED from both sets), under `proudM`. Beside the opening and over it, never in it: the doorway keeps its 1.2 m by 2.7 m.
- The near head of the right wall is as in take 5: 0.2996 m out of its box (MEASURED), inside `leavesM`. The far head keeps to its box (the lead's ruling, n2940 point 3).
- 50 files. The full set 79,712 triangles and 3,891,192 bytes, the smaller set 37,184 triangles and 2,198,164 bytes. 5 files new or changed, 45 the same bytes as take 5 (MEASURED).
- The ring head and the toppled head lie under the water and are not seen from `flooded.test`; they are judged by working looks in the modelling program, each named as that.
- Not built: the back wall's ray and its three heads (stopped); the water's sheet (the look's drawing).
- Every row of these takes stays `stand-in` and names its made files.

## Take 7 of `walk_builder` (Dec 5, 2026, 7:28 AM MT)

- branch `agent/walk-rooms-bake`, commit `b38d3698`; the same command as above, in that branch's tree.
- On the lead's note n2940 of Dec 5, 2026, 6:01 AM MT (point 5, top of the list: the ring head), beside T-I. Numbers in `shapes.json` only; no line of the bake's code changes.
- The ring head (`things.heads`): the working look of take 6 beside T-I showed a narrow, pointed oval with large ears where T-I has a broad round head. Now the head is shorter in its box (`tall01` 0.62 to 0.52, on a taller block) and broader (`wide01` 0.76 to 0.86), its jaw broad (`jaw01` 0.24 to 0.1), its chin blunt, its ears smaller and closer, its mouth opener. Its eyes stay open as in take 6.
- It keeps to its box of the layout (0.5 by 1.3 by 0.7 m): the box is narrower than it is deep, so the head stays narrower than T-I's.
- MEASURED from the baked files and `world/layout.json`: the head's face looks toward the near end and stands 0.014 m behind the kerb along the landing, whose top lies 0.13 m under the head's top. From the landing its eyes are behind the kerb; they show from the pool's side and from over it.
- The ring hangs at its brow on the near side, as the layout's note places it; T-I and S10 have the ring in the head's mouth. Both lines are named to the lead; the layout's place is kept.
- 50 files. The full set 79,112 triangles and 3,869,336 bytes, the smaller set 37,140 triangles and 2,194,536 bytes. 1 files new or changed, 49 the same bytes as take 6 (MEASURED). The frames stand 0.138 m out at most, the near head of the right wall 0.2996 m, both as in take 6.
- Every row of these takes stays `stand-in` and names its made files.

## Take 8 of `walk_builder` (Dec 5, 2026, 9:17 AM MT)

- branch `agent/walk-rooms-bake`, commit `cbeddf58`; the same command as above, in that branch's tree.
- On the lead's note n3010 of Dec 5, 2026, 9:06 AM MT (point 5: the toppled head, the ring heads' eyes), beside S10 and T-I.
- The toppled head (`things.heads`, `wraps.runs`; new lines in `build.py`): the working look of take 6 beside S10 showed an even cage of twelve hoops across a lump with no face. Now seven roots come up from the pool's floor beyond its crown, lie bundled over the crown, run along the head's upper side to its chin and go down to the floor there; two of them, thinner, come down across the face. A root lies on the highest stone near it, so it spans the hollows between brow, nose and lips. No hoops across.
- Its brow, nose, hollows, mouth and lips are deeper, its cells 0.02 m, its ears lower, and it is longer along its box (`tall01` 0.6 to 0.7). Its crown lies toward -x, as S10 has it (it lay toward +x).
- The ring head's eyes (`things.heads`, `eyes.rim01`; new lines in `build.py`): the working look of take 7 beside T-I showed small eyes that lay soft in their hollows. Now each eye has one raised rim right round it and a cut between rim and ball; the two lid bands are gone; the brow is stronger.
- A tried form is not taken: rims at 1.4 of the eye's size ran together over the nose as one band.
- Both heads keep to their boxes of the layout. The ring stays at the brow on the near side, as the layout places it.
- No judged view lies under the water (`views` has `flooded.test` only, over it): these two are judged by working looks in the modelling program beside S10 and T-I, named as such, and by the page's still of `flooded.test` for what shows over the water.
- 50 files. The full set 81,344 triangles and 3,928,984 bytes, the smaller set 36,656 triangles and 2,168,884 bytes. 2 files new or changed, 48 the same bytes as take 7 (MEASURED). The frames stand 0.138 m out at most, the near head of the right wall 0.2996 m, both as in take 7.
- Every row of these takes stays `stand-in` and names its made files.

## Take 9 of `walk_builder` (Dec 5, 2026, 9:36 AM MT)

- branch `agent/walk-rooms-bake`, commit `49d7f98d`; the same command as above, in that branch's tree.
- On the lead's note n3010 of Dec 5, 2026, 9:06 AM MT (point 5: `the ring heads' eyes`; the toppled head, take 8 and on). Numbers in `shapes.json` only; no line of the bake's code changes.
- The far head of the right wall carries a ring (half in the water), so it is a ring head too: its eyes are open as the pool's ring head has them (`eyes`: ball, ring, pupil, one raised rim), its brow stronger, its cells 0.014 m so that ring and pupil hold their line. It keeps to its box. The three heads of the back wall stay stopped and are not touched.
- The toppled head: the working look of take 8 beside S10 showed no eye. Now it has a lidded eye on each side of its nose (`eyes` with no ring and no pupil: the ball between a raised rim, as S10's has it). A tried form is not taken: a narrow cut inside the rim broke into steps at cells of 0.02 m.
- 50 files. The full set 83,830 triangles and 4,015,416 bytes, the smaller set 36,656 triangles and 2,168,884 bytes. 2 files new or changed, 48 the same bytes as take 8 (MEASURED). The frames stand 0.138 m out at most, the near head of the right wall 0.2996 m, both as in take 8.
- Every row of these takes stays `stand-in` and names its made files.

## Take 10 of `walk_builder` (Dec 5, 2026, 12:12 PM MT)

- branch `agent/walk-rooms-bake`, commit `e4b2a2f5`; the same command as above, in that branch's tree.
- On the lead's note n3030 of Dec 5, 2026, 11:45 AM MT (A; point 4), for gap 1 of the working look of take 9 beside S10 (`roots even tubes without forks`).
- The toppled head's roots (`wraps.runs`): nine in the place of seven, of more unlike thickness (`thickM`), and each forks twice: a fork leaves its root at a share of its length, runs beside it, goes off to one side, thinner, and thins out (`forks`, `forkFrom01`, `forkLong01`, `forkOut01`, `forkThick01`). New lines of the bake's code; the forks draw from a seed of their own (`forkSeed`), so that no other strand of the room moves.
- 50 files. The full set 86,938 triangles and 4,159,060 bytes, the smaller set 37,432 triangles and 2,212,864 bytes. 1 files new or changed, 49 the same bytes as take 9 (MEASURED). The frames stand 0.138 m out at most, the near head of the right wall 0.2996 m, both as in take 9.
- A scratch camera at S10's place (the layout's second camera of the room, read by code) in the modelling program shows the room by the layout's places: the toppled head lies at the bottom edge and the pool's ring head under the eye, where S10 has the one in the middle distance and the other at the right edge. Named to the lead; no solid moves.
- Every row of these takes stays `stand-in` and names its made files.

## Take 11 of `walk_builder` (Dec 5, 2026, 12:22 PM MT)

- branch `agent/walk-rooms-bake`, commit `21c04a2f`; the same command as above, in that branch's tree.
- On the lead's note n3030 of Dec 5, 2026, 11:45 AM MT (A; point 4). The working look of take 10 beside S10 showed its nine roots with two forks each as one bundle that hid the face. Numbers in `shapes.json` only; no line of the bake's code changes.
- The toppled head's roots (`wraps.runs`): six, three of them down across the face (`cross`, `crossTo01`), one fork each that goes farther off (`forkOut01`); the others keep nearer the head's upper edge (`from01`, `to01`), so that brow, eye, nose and lips stay clear between them.
- 50 files. The full set 84,214 triangles and 4,034,300 bytes, the smaller set 36,744 triangles and 2,174,792 bytes. 1 files new or changed, 49 the same bytes as take 10 (MEASURED). The frames stand 0.138 m out at most, the near head of the right wall 0.2996 m, both as in take 10.
- Every row of these takes stays `stand-in` and names its made files.

## Take 12 of `walk_builder` (Dec 5, 2026, 2:42 PM MT)

- branch `agent/walk-rooms-bake`, commit `7da932f9`; the same command as above, in that branch's tree.
- On the lead's note n3040 of Dec 5, 2026, 1:16 PM MT (worst first; the toppled head second). The working look of take 11 beside S10: a low round lump where S10's is a long head with a neck.
- The toppled head (`things.heads`, `ends`): beyond its chin, along its long way and inside its box, a neck: a round stump with twelve flat sides, 0.21 m in radius, 0.28 m beyond the head's end and 0.3 m into it. It leaves its box by -0.0017 m at the most (MEASURED from the made file; 0 or less is inside).
- Three tries with a worn block over the crown, as S10 has a squared band there, stood as a box on the head in the working looks and are not handed in.
- 50 files. The full set 84,310 triangles and 4,038,792 bytes, the smaller set 36,808 triangles and 2,177,976 bytes. 1 files new or changed, 49 the same bytes as take 11 (MEASURED). The frames stand 0.138 m out at most, the near head of the right wall 0.2996 m, both as in take 11.
- Every row of these takes stays `stand-in` and names its made files.

## Take 13 of `walk_builder` (Dec 5, 2026, 4:07 PM MT)

- branch `agent/walk-rooms-bake`, commit `543031ec`; the same command as above, in that branch's tree.
- On the lead's note n3043 of Dec 5, 2026, 3:31 PM MT (the toppled head's face cut deeper), for gaps 1 and 2 of take 12 beside S10.
- The toppled head (`things.heads`, see its `take13Note`): the brow, the eyes' hollows, the nose, the lips, the mouth and the chin each stand or sink by a larger share of the depth, over a lower dome; `band`: a flat band over the brow, squared at both its ends, with upright cuts across it, part of the head's own stone and no block laid on it. It leaves its box by -0.0017 m at the most (MEASURED from the made file; 0 or less is inside).
- One optional key of the heads' relief in the bake's code (`band`); a head without the key is made as before.
- 50 files. The full set 84,430 triangles and 4,043,768 bytes, the smaller set 36,808 triangles and 2,177,972 bytes. 1 files new or changed, 49 the same bytes as take 12 (MEASURED). The frames stand 0.138 m out at most, the near head of the right wall 0.2996 m, both as in take 12.
- Every row of these takes stays `stand-in` and names its made files.

## Take 14 of `walk_builder` (Dec 5, 2026, 4:59 PM MT)

- branch `agent/walk-rooms-bake`, commit `4254f259`; the same command as above, in that branch's tree.
- On the lead's note n3043 of Dec 5, 2026, 3:31 PM MT (the right wall's heads), for the gap of the still of take 9 beside S09 (`dark masses with no face to read`).
- The two heads of the right wall (`things.heads`, see their `take14Note`): the brow, the eyes' hollows, the nose, the lips and the mouth each stand or sink by a larger share of the depth, over a lower dome; `turn01`: the face is turned along its wall toward the room's way in, where the judged view stands (the far head less: its ring is a solid of the layout and stays where it hangs); `turnBackM`: the whole head a little back the other way, so that it keeps to its box along the wall.
- One optional key of the heads' making in the bake's code (`turn01`, with `turnBackM`); a head without the key is made as before.
- 50 files. The full set 84,430 triangles and 4,054,688 bytes, the smaller set 36,808 triangles and 2,179,992 bytes. 2 files new or changed, 48 the same bytes as take 13 (MEASURED). The frames stand 0.138 m out at most, the near head of the right wall 0.2725 m, the latter within `units.flooded.build.leavesM`.
- Every row of these takes stays `stand-in` and names its made files.

## Take 15 of `walk_builder` (Dec 5, 2026, 5:59 PM MT)

- branch `agent/walk-rooms-bake`, commit `42403321`; the same command as above, in that branch's tree.
- On the lead's note n3044 of Dec 5, 2026 (the worst place of the room beside its picture), for gap 1 of take 14's line beside S09 (`the near head of the right wall reads as a hood`) and gap 3 of take 13's line beside S10 (`the roots are smooth pale hoses`).
- The near head of the right wall (`things.heads[0].out.riseM`, see its `take15Note`): it leans out over a longer rise from `units.flooded.build.leavesOverEyeM` over the walker's eye up; nothing of it stands out of its box lower than before.
- The roots over the toppled head (`things.heads[2].wraps.gnarl`, see its `note`): each swells into knots along its way, drawn from its own seed, nowhere thicker than the room it has inside the head's box. One optional key of the bake's code; roots without the key are made as before.
- 50 files. The full set 84,430 triangles and 4,054,240 bytes, the smaller set 36,808 triangles and 2,179,660 bytes. 2 files new or changed, 48 the same bytes as take 14 (MEASURED). The frames stand 0.138 m out at most, the near head of the right wall 0.1894 m, the latter within `units.flooded.build.leavesM`.
- Every row of these takes stays `stand-in` and names its made files.

## Take 16 of `walk_builder` (Dec 5, 2026, 7:13 PM MT)

- branch `agent/walk-rooms-bake`, commit `ad0c7c91`; the same command as above, in that branch's tree.
- On the lead's note n3044 of Dec 5, 2026 (the worst place of the room beside its picture), for gap 2 of take 15's line beside S09 (`no roots hang down its walls`).
- Hanging roots (`things.hangs`, see each `note`): thin roots hang down the right wall, the near part of the left wall and the part beyond the doorway from their tops and lie on the wall's face, each of its own length, thinning to its tip and swaying; none hangs lower than `units.flooded.build.leavesOverEyeM` over the walker's eye, so that no way is made narrower, and none hangs over a head of the right wall. Dressing built into each wall's own file (the lead's note n2930, point 5): no thing is added to the layout and no solid moves. The back wall is not touched. One optional key of the bake's code.
- 50 files. The full set 89,650 triangles and 4,305,860 bytes, the smaller set 38,200 triangles and 2,265,380 bytes. 3 files new or changed, 47 the same bytes as take 15 (MEASURED). The walls' files stand 0.138 m out of their boxes at most (frames and roots), the near head of the right wall 0.1894 m, the latter within `units.flooded.build.leavesM`.
- Every row of these takes stays `stand-in` and names its made files.

## Take 17 of `walk_builder` (Dec 5, 2026, 7:23 PM MT)

- branch `agent/walk-rooms-bake`, commit `9f1b39c9`; the same command as above, in that branch's tree.
- On the lead's note n3044 of Dec 5, 2026, for the working look of take 16 from S10's own place beside S10 (`the roots lie in one sheaf across the toppled head's face and hide it`).
- The roots over the toppled head (`things.heads[2].wraps.runs`, see its `take17Note`): they keep to the head's upper side, and two, not three, come down across the face. Numbers only. By eye in a working look in the modelling program: seen from above little is changed; the face's lower half lies freer.
- 50 files. The full set 89,650 triangles and 4,305,860 bytes, the smaller set 38,200 triangles and 2,265,380 bytes. 1 files new or changed, 49 the same bytes as take 16 (MEASURED). The walls' files stand 0.138 m out of their boxes at most, the near head of the right wall 0.1894 m, the latter within `units.flooded.build.leavesM`.
- Every row of these takes stays `stand-in` and names its made files.

## Take 18 of `walk_builder` (Dec 5, 2026, 7:47 PM MT)

- branch `agent/walk-rooms-bake`, commit `005ffb18`; the same command as above, in that branch's tree.
- On the lead's note n3045 of Dec 5, 2026, for the working look of take 17 beside S10 (`the neck is a sawn pipe`).
- The toppled head's neck (`things.heads[2].ends[0]`: `jagM`, `jagSeed`, `sunk01`; see `take18Note`): it is broken off: round its end the rim stands back by unlike lengths and its middle is sunk. It only grows shorter, so it stays inside the head's box. One optional key of the bake's code. By eye in a working look in the modelling program: the end reads as a broken stump, still with flat sides.
- 50 files. The full set 89,650 triangles and 4,305,864 bytes, the smaller set 38,200 triangles and 2,265,380 bytes. 1 files new or changed, 49 the same bytes as take 17 (MEASURED). The walls' files stand 0.138 m out of their boxes at most, the near head of the right wall 0.1894 m, the latter within `units.flooded.build.leavesM`.
- Every row of these takes stays `stand-in` and names its made files.

## Take 19 of `walk_builder` (Dec 5, 2026, 8:36 PM MT)

- branch `agent/walk-rooms-bake`, commit `a491d160`; the same command as above, in that branch's tree.
- On the lead's note n3045 of Dec 5, 2026, for gaps 2 and 3 of the still of take 17 beside S09 (`the hanging roots are few, pale and straight`; `the right wall's two heads stand as dark masses with no neck, crack or moss to be seen`) and the working look of take 18 beside S10 (`the roots lie as one sheaf`).
- The hanging roots: more of them (26, 15 and 7 on the three walls) and drawn together in bunches (`clumps`, `clumpM`), swaying wider. None hangs lower than `units.flooded.build.leavesOverEyeM` over the walker's eye, as before.
- The right wall's two heads: `cracks`, wandering lines cut into the face; the near head's cells finer. In the working look they read as faint creases on the brow, no more. A cushion of moss on the near head's crown (`tufts`) was baked once and taken out again: it read as a row of beads.
- The toppled head: three roots across it again, steeply slanted and waved, crossing the runs.
- 50 files. The full set 96,226 triangles and 4,590,328 bytes, the smaller set 39,448 triangles and 2,335,880 bytes. 6 files new or changed, 44 the same bytes as take 18 (MEASURED). The walls' files stand 0.138 m out of their boxes at most, the near head of the right wall 0.1894 m, the latter within `units.flooded.build.leavesM`.
- Every row of these takes stays `stand-in` and names its made files.

## Take 21 of `walk_builder` (Dec 5, 2026, 9:57 PM MT)

- branch `agent/walk-rooms-bake`, commit `bd3e7493`; the same command as above, in that branch's tree.
- On the lead's note n3045 of Dec 5, 2026, for gaps 2 and 3 of the still of take 19 beside S09 (`the right wall's near head is a broad dark mask seen side on, where S09's is a pale whole head turned to the viewer, with a neck`; `the hanging roots are pale threads on a dark wall where S09's are dark and tangled`). Take 20 (bake `815ea857`) was baked and not handed in: its neck was a whole round stump about the wall's face, half of it behind that face and so out of its thing's box under the walker's eye; `src/scenes/flooded/made.test.ts` caught it (red). Take 21 holds take 20's changes and mends that.
- The near head: narrower (`wide01` 0.8 to 0.66, the ears with it), turned farther along its wall toward the judged view (`turn01` 0.25 to 0.6; `turnBackM` 0.12 keeps it in its box along the wall), shorter in its box and at its upper end (`tall01` 0.8, `up01` 1), and under its chin a neck (`ends`, the toppled head's own key, with `alongM` and `keepIn`): a round stump about the wall's own face, narrow where it goes up into the head and broadening to its foot at the box's lower end; what of it would lie behind the wall's face is laid flat on that face (`keepIn`). In the working look it reads as a head on a neck, no longer as a mask; it is still seen more from its side than S09's.
- The far head: narrower and turned as the near one (`wide01` 0.64, `turn01` 0.5, `turnBackM` 0.08). It keeps to its box (the lead's note n2940). In the working look it reads as a thin face in profile where S09's is a whole round head: a relief on a wall that is seen from so far to its side shows its profile.
- The hanging roots of the three walls wear the look's `hanging-root-curtain` in the place of the pale root bark of the temple tree (the look's words: the roots that hang through the hall of roots' roof and cling to its walls, warm orange-brown strands; S09's are thin red-brown strands), and hang longer (`long01` 0.55 to 1). The builder's choice among the look's surfaces: the layout and the inventory name none for them (they are dressing). None hangs lower than before.
- No way is made narrower: under `units.flooded.build.leavesOverEyeM` over the walker's eye nothing of the near head or its neck is out of its box (the room's own test measures it from the made file).
- 50 files. The full set 93,782 triangles and 4,520,804 bytes, the smaller set 39,184 triangles and 2,329,600 bytes. 5 files new or changed, 45 the same bytes as take 20 (MEASURED). The walls' files stand 0.138 m out of their boxes at most, the near head of the right wall 0.2029 m, the latter within `units.flooded.build.leavesM`.
- Every row of these takes stays `stand-in` and names its made files.

## Take 22 of `walk_builder` (Dec 5, 2026, 11:35 PM MT)

- branch `agent/walk-rooms-bake`, commit `1c1b65d4`; the same command as above, in that branch's tree.
- On the lead's note n3045 of Dec 5, 2026, for the gaps of the still of take 21 beside S09 and of the working looks beside S09 and S10 (`the near head is long, narrow and flat faced on a long thin neck where S09's is a broad round head on a short thick neck`; `S09 has roots that hang through the hole in the roof into its ray; the room had none`; `the fallen heads lie on bare stone where S10's lie in tufts of water weed`; `under a tangle of thick roots, its face not to be read`).
- The near head of the right wall: broader (`wide01` 0.66 to 0.76, `earAt01` 0.82, `turnBackM` 0.09), its skull rounder (`dome01` 0.6), brow, eye hollows and lips cut deeper (`brow01` 0.2, `socket01` 0.24, `lips01` 0.18, `nose01` 0.34). The first working look of these numbers showed the old fault still: mouth and chin lay flat in the box and the brow leaned out over them like a visor, because only what is `units.flooded.build.leavesOverEyeM` over the walker's eye may leave the box. So the head is shorter (`tall01` 0.8 to 0.62: 0.744 m tall, its chin just over that height), the whole of it stands out as one round head (`out.riseM` 0.55 to 0.12, `out.M` 0.4 to 0.31), and its neck is a short thick stump under the chin, inside the box (`ends[0]`: `longM` 0.14, `bevelM` 0.04, `rM` 0.2, `end01` 0.95). In the working look from S09's own place it reads as a whole head turned to the viewer, as S09's does; S09's is taller in the skull and its eyes are lidded where mine are two cut slots.
- The far head of the right wall: its skull rounder (`dome01` 0.52 to 0.6, `nose01` 0.34). It keeps to its box (the lead's note n2940) and still reads as a thin face in profile from S09's own place.
- The pitted head: cells of 0.014 m in the full set (0.03 before) and wider pits (`pitScaleM` 0.022 to 0.045, `pitM` 0.03). Its ear still stands up from it as a round stub.
- The toppled head: fewer and thinner roots over it (`wraps.runs.count` 6 to 4, `wraps.thickM` [0.016, 0.04] to [0.012, 0.028], `crossThickM` [0.008, 0.016]). Its face is still hard to read under them.
- Water weed (`weeds`, a new optional key of a fallen head): tufts of thin three-sided blades on the pool's floor before the head's face and at its ends, inside the head's own box, in the look's `fern` (the builder's choice among the look's surfaces: the layout and the inventory name none; they are dressing). 34 tufts at the toppled head, 20 at the pitted head.
- Roots through the roof's hole (`things.drops`, a new optional key): 16 thin roots that start in `Hole in the roof, back left` and hang free into the room, in the look's `hanging-root-curtain`, built into the file of `Roof slabs, back left edge`. They leave that slab's box, all of them over the walker: `units.flooded.build.leavesM` has a second entry for that slab, as measured (a step of `walk_builder`'s own under n3045 point 2, named in its report, to be taken back by removing the entry and the key `drops`; the first entry was the lead's ruling, n2750 ruling 2 and n2930 point 3). No thing is added to the layout, no solid changes and no way is made narrower; `world/layout.json` is not edited.
- 50 files. The full set 111,902 triangles and 5,497,188 bytes, the smaller set 40,280 triangles and 2,411,320 bytes. 5 files new or changed, 45 the same bytes as take 21 (MEASURED). The walls' files stand 0.138 m out of their boxes at most, the near head of the right wall 0.2950 m and the roots through the roof's hole 1.416 m out of their slab's box (their lowest point 2.284 m over the room's floor), both within `units.flooded.build.leavesM`.
- Every row of these takes stays `stand-in` and names its made files.

## Take 23 of `walk_builder` (Dec 6, 2026, 12:49 AM MT)

- branch `agent/walk-rooms-bake`, commit `c06b9108`; the same command as above, in that branch's tree.
- On the lead's note n3045 of Dec 5, 2026, for the gaps of the page's still of take 22 beside S09 (`the door frame is two plain bands where S09's is a stepped moulding`; `the near head shows its profile, dark and smooth, where S09's is turned three quarters to the viewer, pale, chipped and mossy with lidded eyes`; `the side walls are smooth where S09's are the same masonry as its back wall`).
- The doorway's frame (`things.frames[0]`): four bands in place of two, each narrower and prouder than the one outside it (`wideM` [0.27, 0.2, 0.13, 0.06], `proudM` [0.04, 0.07, 0.1, 0.13]; the proudest under `units.flooded.build.proudM`), each jamb's band in two stones (`jambCuts01` 0.52), finer worn edges, less wear and few knocked corners. Beside the opening and over it, never in it: no way is narrower. In the working look it reads as a fine stepped moulding up the jamb and over the lintel; S09's has a heavier head piece over it.
- The near head of the right wall: the face's own plane is turned toward S09's place (`out.faceTurn01` 0.8: its far side stands farther out, its near side less; `out.M` stays 0.31); narrower with its ears nearer (`wide01` 0.62, `earAt01` 0.68), a stronger brow over deeper hollows (`brow01` 0.26, `socket01` 0.26), shut lids with the seam where they meet (`lid01` 0.13, `lidWide01`, `lidTall01`, `seam01`, `seamDown01`, `seamTall01`: new optional keys), cells of 0.012 m, pits from a lower mark. MEASURED from the baked set: 0.2933 m out of its box at the most (allowed 0.301), nothing of it out of the box lower than 2.128 m over the floor (needed 2.05). Still wrong beside S09: its pits and wear hardly show, and it reads as a face on a neck where S09's is a whole round head whose crown runs back into the wall.
- The far head of the right wall: the same pits and wear; it keeps to its box (MEASURED 0.0093 m, the cells' rounding) and is still a thin profile from S09's place. The pitted head's ear lower (`ear01` 0.1).
- The left wall's three parts and the right wall (`stone.faces`): joints of 0.012 to 0.028 (were 0.008 to 0.02), worn edges of 0.01 to 0.022, more lean and wear; on the left wall faces that stand back by up to 0.03 from their solid's face, never past it; on the right wall as before, so that no slit opens behind the rims of its two heads. The kerbs keep theirs. The three heads and the ray of the back wall are not touched.
- 50 files. The full set 113,548 triangles and 5,561,332 bytes, the smaller set 40,394 triangles and 2,416,252 bytes. 7 files new or changed, 43 the same bytes as take 22 (MEASURED). The walls' files stand 0.132 m out of their boxes at most, the near head of the right wall 0.2933 m and the roots through the roof's hole 1.416 m out of their slab's box (their lowest point 2.284 m over the room's floor), both within `units.flooded.build.leavesM`.
- Every row of these takes stays `stand-in` and names its made files.

## Take 24 of `walk_builder` (Dec 6, 2026, 2:01 AM MT)

- branch `agent/walk-rooms-bake`, commit `5fdb93e5`; the same command as above, in that branch's tree.
- On the lead's note n3045 of Dec 5, 2026, for gaps 2 and 3 of the page's still of take 23 beside S09 (`the side walls are flat clean blocks, all of one tone, with no moss, where no two of S09's stones are of one tone, each is mottled, and its left wall carries green in its joints from the water up`; `S09's near head is patched pale with lichen and mottled, mine is of one dull tone`).
- The maker's tone (`stone.tone`, a new optional key, read in `pipeline/blender/roots/build.py`, `block`): every laid stone carries one number a point beside the look's masks, the attribute `_TONE` of its file (src/world/surfaces.ts, `toneOf`: 1 leaves the surface's colour as it is, less darkens it, more makes it paler; the look multiplies it onto its sheet, as it does for the alligator's hide by the lead's ruling of Dec 3, 2026, 4:52 PM MT). A stone's own tone lies between 0.72 and 1.28, by its place alone (no draw of the stone's own numbers is used, so no shape moves); over its faces it is mottled by 0.2 in patches of 0.35 m and by 0.1 in specks of 0.07 m. It evens out to 1: the look's colour stays the look's. A step of `walk_builder`'s own under n3045 point 2, named in its report; it is taken back by removing the key `tone`.
- The right wall's two heads (`tone`, a new optional key of a head): patches of 0.12 m that are paler by 0.7 with a hard edge, and a fine mottle of 0.18 in specks of 0.045 m, as a rule of the place for every point of the head.
- Moss in the joints (`stone.growth`, as the hall and the side room have it; new here: `only`, a pattern of the solids that take it, and `fromWater`, which counts from `water_level_y` of world/layout.json and sets none under it): low cushions in the bed joints of `Left wall, near part` alone. That wall stands over the pool, 2.6 m and more from the walker's way; the right wall, the left wall beyond the doorway and the part over the doorway take none. A cushion's crown stands at most a fifth of its radius (0.13 m at most) out of the joint, under `units.flooded.build.proudM`. Dressing in the wall's own file: no thing added to the layout, no solid changed, no way narrower.
- No shape of a head, of the door's frame or of a stone changes in this take; the three heads and the ray of the back wall are not touched (the back wall's laid stones take the tone as every laid stone does).
- 50 files. The full set 114,766 triangles and 5,832,124 bytes, the smaller set 41,612 triangles and 2,602,892 bytes. 31 files new or changed, 19 the same bytes as take 23 (MEASURED). The walls' files stand 0.132 m out of their boxes at most, the near head of the right wall 0.2933 m and the roots through the roof's hole 1.416 m out of their slab's box (their lowest point 2.284 m over the room's floor), both within `units.flooded.build.leavesM`.
- Every row of these takes stays `stand-in` and names its made files.

## Take 25 of `walk_builder` (Dec 6, 2026, 2:42 AM MT)

- branch `agent/walk-rooms-bake`, commit `ac027b82`; the same command as above, in that branch's tree.
- On the lead's note n3045 of Dec 5, 2026, for gap 3 of the page's still of take 24 beside S09 (`the moss cushions in the joints of the left wall's near part read as dark faceted knobs standing out of the wall, nothing like S09's flat green moss`).
- The cushions are taken back: the key `stone.growth` is gone from the room's shapes, and `Left wall, near part` is laid as it was in take 23 but for the stones' tone. A step of `walk_builder`'s own under n3045 point 2, taken in take 24 and taken back here, as its report said it could be. The script's two new words for it (`only`, `fromWater`) stay, unused here.
- A flat face shaded flat (`stone.faceNormals`, a new optional key, read in `pipeline/blender/roots/build.py`, `to_blender`): every stone is shaded round, and a corner where a flat face meets its worn edge took a way between the two, so that a face of few cells was shaded as a swell from edge to edge. The corners of a laid stone now take the way their largest faces look (the modelling program's weighted normals by face area, weight 50 of 100: a corner's faces weighed by their areas alone, so that the thin faces of a worn edge count little; a first try at 90 shaded the hewn skin of the near stones flat as well and was taken back in the working look); the worn edge alone turns. No point moves and no triangle is added: the files' corners carry other normals, nothing else.
- No shape of a head, of the door's frame or of a stone changes in this take; the three heads and the ray of the back wall are not touched (the back wall's laid stones take the flat shading as every laid stone does).
- 50 files. The full set 113,548 triangles and 5,772,072 bytes, the smaller set 40,394 triangles and 2,542,844 bytes. 27 files new or changed, 23 the same bytes as take 24 (MEASURED). The walls' files stand 0.132 m out of their boxes at most, the near head of the right wall 0.2933 m and the roots through the roof's hole 1.416 m out of their slab's box (their lowest point 2.284 m over the room's floor), both within `units.flooded.build.leavesM`.
- Every row of these takes stays `stand-in` and names its made files.

## Take 26 of `walk_builder` (Dec 6, 2026, 3:19 AM MT)

- branch `agent/walk-rooms-bake`, commit `ff4aa4fa`; the same command as above, in that branch's tree.
- On the lead's note n3045 of Dec 5, 2026, for gap 3 of the page's still of take 24 beside S09 (`the head is still a dark shape whose brow sits on it like a cap, its eyes not to be read`), held beside S09 in a grey working look in the modelling program (`the eyes are slits under a sharp ridge, the cheeks flat, the ear a small flap, where S09's head has heavy lids over round eyes, cheekbones, and long ears whose lobes hang to the jaw`).
- The near head alone (`things.heads`, its row; new optional keys `browTall01`, `cheek01`, `earTall01`, `earMid01`, `earWide01`, read in `pipeline/blender/flooded/build.py`, `relief`; a head that does not name them keeps the numbers the script had, so no other head changes): the brow lower and taller (`brow01` 0.26 to 0.19, `browTall01` 0.1); the lids rounder and fuller over the ball (`lid01` 0.13 to 0.2, `lidWide01` 0.14, `lidTall01` 0.075), their seam a little deeper (`seam01` 0.09); cheekbones (`cheek01` 0.1); the ears longer and lower, and broad and low so that they lie against the head (`earTall01` 0.27, `earMid01` -0.04, `earWide01` 0.1, `ear01` 0.3 to 0.24).
- The right wall's two heads, the maker's tone (`tone.base` 1.0 to 2.4, `tone.blotch` 0.7 to 0.5; gap 2 of the same still: `the near head is near black with a few pale flecks, where S09's is pale grey`): the look's sheet for this stone draws very dark on the page; the tone lifts these two heads toward S09 with no word of the look's changed. A step of `walk_builder`'s own on n3045, point 2, named in the report; it is taken back by setting `base` to 1.
- The side walls' stones (`stone.faces`, the rows of the left wall's three parts and the right wall; gap 1: `clean and smooth as cut clay, where S09's stones are rough hewn and chipped at their edges`): more corners knocked off, a little deeper (`chipShare01` 0.3 to 0.45, `chipM` 0.07 to 0.085); a chip is a draw of the stone's own numbers, so the stones of these four solids are drawn anew and their joints lie elsewhere than in take 25; none leaves its box. Tried in the same take and taken back, both seen in grey working looks in the modelling program: worn edges of 0.014 to 0.034 m made the stones pillows again; a hewn, pitted skin near the eye (`near`) cost 70,000 triangles and was not to be read from S09's place.
- No frame and no other head changes; the three heads and the ray of the back wall are not touched.
- 50 files. The full set 113,968 triangles and 5,787,260 bytes, the smaller set 40,434 triangles and 2,543,388 bytes. 6 files new or changed, 44 the same bytes as take 25 (MEASURED). The walls' files stand 0.132 m out of their boxes at most, the near head of the right wall 0.2928 m and the roots through the roof's hole 1.416 m out of their slab's box (their lowest point 2.284 m over the room's floor), both within `units.flooded.build.leavesM`.
- Every row of these takes stays `stand-in` and names its made files.

