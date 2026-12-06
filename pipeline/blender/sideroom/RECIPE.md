# The side room: how its made files are made again

Written Dec 4, 2026, 9:24 PM MT, by `walk_builder`, as the third scene builder (the lead's note n2650 of Dec 4, 2026, 8:52 PM MT, point 3). `kit/06-ASSETS.md`, Built assets, Recipes: "The script is the recipe." The recipe is `scenes_far_builder`'s (its mail of Dec 4, 2026, 9:16 PM MT), followed step by step.

The made files lie in `public/models/sideroom/` with their table `models.json` (the config's `units.sideroom.build.models`), a smaller set for the tier `rough` in `public/models/sideroom/rough/` with its own table (`units.sideroom.build.files`), with a line in `ASSETS.md`. The page draws them: `src/scenes/sideroom/draw.ts` hands in each thing of the layout whose row in `src/scenes/sideroom/parts.json` names a made file as that file, in the place of its grey stand-in (`src/scenes/sideroom/made.ts`). Every row reads stand-in: a row's word is the lead's.

## What a sheet would hold

Written Dec 4, 2026, 10:51 PM MT, by the lead's note n2700 (Dec 4, 2026, 9:46 PM MT, point 5): "Put what a sheet would hold at the head of each room's RECIPE.md: the judged view and its tick, the parts and their rows, the gaps beside the picture. The kit's sheets are mine to add." Nothing here is called approved or finished.

### The judged view

- View `sideroom.test` of `config/showcase.json`: world/layout.json, the camera of S11, beside `S11`, in the state it names: the preset `sideroom` at tick 0.
- The unit's pictures (`units.sideroom.keys`): `S11`.
- Drawn with `npm run build`, then `npm run still -- --scene world --view sideroom.test --out <png>` (the film tier), then `npm run compare -- --view sideroom.test --still <png>`: the still beside the picture, unmarked.

### The parts and their rows

`src/scenes/sideroom/parts.json` holds 26 rows. Every row reads `stand-in`: a row's word changes on the lead's word only. 25 rows name a made file, which the page draws; 1 is drawn grey (since take 4; 22 and 4 before it).

| Row | Made file (full set) | Triangles |
|---|---|---|
| Side passage step up 1 | `side-passage-step-up-1.glb` | 254 |
| Side passage step up 2 | `side-passage-step-up-2.glb` | 456 |
| Side passage step up 3 | `side-passage-step-up-3.glb` | 356 |
| Side passage step up 4 | `side-passage-step-up-4.glb` | 640 |
| Side passage step up 5 | `side-passage-step-up-5.glb` | 458 |
| Side passage step up 6 | `side-passage-step-up-6.glb` | 716 |
| Side passage floor, wet end | `side-passage-floor-wet-end.glb` | 428 |
| Side passage landing | `side-passage-landing.glb` | 1,534 |
| Side passage wall, north | `side-passage-wall-north.glb` | 23,765 |
| Side passage wall, south | `side-passage-wall-south.glb` | 24,649 |
| Side passage roof | `side-passage-roof.glb` | 1,496 |
| Cell floor | `cell-floor.glb` | 6,792 |
| Cell back wall | `cell-back-wall.glb` | 30,543 |
| Cell wall, left of the camera | `cell-wall-left-of-the-camera.glb` | 36,841 |
| Cell wall, right of the camera | `cell-wall-right-of-the-camera.glb` | 8,842 |
| Jamb, left of the camera | `jamb-left-of-the-camera.glb` | 10,602 |
| Jamb, right of the camera | `jamb-right-of-the-camera.glb` | 40,320 |
| Cell roof, main | `cell-roof-main.glb` | 1,668 |
| Cell roof, edge | `cell-roof-edge.glb` | 476 |
| Raised slab | `raised-slab.glb` | 1,532 |
| Rusted lantern on its side | `rusted-lantern-on-its-side.glb` | 912 |
| Cans, mug and candle stub | `cans-mug-and-candle-stub.glb` | 2,472 |
| Skeleton sitting against the back wall | `skeleton-sitting-against-the-back-wall.glb` | 95,556 |
| Bedroll | `bedroll.glb` | 2,500 |
| Journal on the raised slab | `journal-on-the-raised-slab.glb` | 840 |

The triangles above are take 39's, read from the table `public/models/sideroom/models.json`.

Drawn grey:

- Water in the side passage: not begun.

In S11 and in no row, because `world/layout.json` lists no thing for them in area 7a: the hat beside the skeleton, the bracket fungi on the walls, the webs, the fallen can on the floor. The candle stub belongs to the row of the cans and stands in their file from take 6.

### The gaps beside the picture

Looks (the lead's note n2770, point 1: small copies, unmarked): `looks/take4-frame-of-the-page-film-sideroom-test-on-03976d3c.webp`, the page's still of take 4 at the film tier, at half its size.

Take 13 (Dec 5, 2026, 12:22 PM MT; the lead's note n3030, A and point 4; the still drawn on `3c397a4f`, on which no four has run; sha256 `e4bd842b...`; `looks/take13-frame-of-the-page-film-sideroom-test-on-3c397a4f.webp`, at half its size), beside S11, by eye, unmarked, the three largest in one line: (1) the stone and the light, as in take 12: smooth pale blocks in an even light where S11 has rough mossed stone, dark, with one warm shaft (the surfaces and the light are the look's); (2) the skeleton is still a smooth doll: the slump of this take hardly shows from the judged view, the jacket is a plain tube with pale bars where S11 has ribs in an open ragged jacket, and the legs are two straight sticks; (3) the lantern and the hat are small and flat in colour, the fungi stand as one even column, the webs are few straight bright threads.

Take 15 (Dec 5, 2026, 1:46 PM MT; the lead's note n3040, the skeleton first; the still drawn on `998a8ea0`, film tier, 400.27 s to draw, sha256 `5b840cd9...`; `looks/take15-frame-of-the-page-film-sideroom-test-on-998a8ea0.webp`, at half its size), beside S11, by eye, unmarked, the three largest in one line: (1) the stone and the light, as before: smooth pale blocks in an even light where S11 has rough mossed stone, dark, with one warm shaft (the surfaces and the light are the look's); (2) the skeleton has a jacket now, a body with dark open fronts and ribs, but he is still a doll: the skull shows no sockets and no teeth from here, the legs are two thick straight pipes where S11 has one knee up and the shin bones bare, the jacket's fronts, collar and pockets are too slight to read at this size, and there is no web over him; (3) he sits small and high at the left where S11 has him large in the middle of the frame, and the bedroll, the hat (brown; S11's is olive) and the lantern lie apart where S11 gathers them at his side. Nothing here is called approved or finished.

Take 16 (Dec 5, 2026, 2:43 PM MT; the lead's note n3040; `looks/take16-a-working-look-in-the-modelling-program.webp`: a working look in the modelling program, never a frame of the page; no still of the page is drawn of this take yet), beside S11, by eye, unmarked, the three largest in one line: (1) as in take 15, the stone and the light, which are the look's; (2) the skeleton sits as S11's now, one knee up and the shin bones bare, but near to he is a padded doll: the skull has no sockets and no teeth cut into it, the ribs are a ladder of bars on a trunk where S11 has an open cage with the spine behind it, the hands are four straight pins, and the jacket has no rag, no fold at the elbow and no button; (3) he sits small and high at the left of the judged view where S11 has him large in the middle, and no web lies over him. Nothing here is called approved or finished.

Take 38 (Dec 6, 2026, 1:54 PM MT; the still drawn on `b3f6dfc3`, view `sideroom.test`, film tier, 447.15 s, sha256 `cadc27a2...`; `looks/take38-frame-of-the-page-film-sideroom-test-on-b3f6dfc3.webp`), beside S11, by eye, held near at the skeleton, unmarked, the three largest in one line: (1) the skeleton's cloth: his sleeves and trouser legs are crumpled now and no round tubes, but they read as ragged, mottled lumps with a spiky outline, nearer moss than cloth (the mottle is the look's, ask 7), the jacket's collar is a thick roll over his shoulders, and no pocket, button or lapel is read, where S11's is a dull olive jacket of thin cloth that hangs in a few long creases, with a collar, lapels, buttons and flapped pockets, and trousers bunched at the knee; (2) his bones: the skull has two round eye hollows, a nose hole and single teeth now and reads as a skull, but it is pale cream and clean where S11's is stained brown with its jaw a little open; his ribs are a slanted flat ladder of pale bars where S11's are a round, deep brown cage with a breastbone before it and the spine behind; and he sits small and far (the layout's and the camera's, ask 2); (3) the wall and the dressing: the cell's back wall is pale blue-grey mottled stone under a hard white ray, with no moss, where S11's is dark grey-green stone, mossed, in a soft warm light; the webs are thin pale lines by his head with no dusty veil between them; the hat lies dark in the shade before the slab, a crown and a brim to be made out, where S11's lies lit beside his hand; the fungi are pale tan plates, the lantern small at the left wall's foot, the cans orange.

Take 37 (Dec 6, 2026, 12:11 PM MT; the still drawn on `e1853aef`, view `sideroom.test`, film tier, 428.33 s, sha256 `99bc7fcd...`; `looks/take37-frame-of-the-page-film-sideroom-test-on-e1853aef.webp`; no still was drawn of take 36, so this line holds what takes 36 and 37 changed), beside S11, by eye, held near at the skeleton, unmarked, the three largest in one line: (1) the skeleton: his jacket stands open in a clean V with a darker band along each edge now and reads as an open jacket over ribs, but no pocket or button is read, its collar is a thick roll over his shoulders, and his sleeves and trouser legs are round stuffed tubes of a mottled olive that reads as felt, where S11's is a dull olive jacket of thin cloth that hangs flat in creases, with a collar, lapels, buttons and flapped pockets; his ribs are a flat ladder of even pale bars where S11's are a rounded brown cage, his skull and bones pale cream, the skull white where the ray strikes it; and he sits small and far (the layout's and the camera's, ask 2); (2) the walls: the cell's back wall is worn, mottled grey stones with round edges in dark joints now, nearer S11's, but pale blue-grey under a hard white ray with no moss, where S11's are grey-green, mossed in their joints, in a soft warm light; the passage's walls and jambs are still huge smooth brown faces with dark gaps, where S11's near jamb is rough stone lit orange; (3) the dressing: the webs are a pale haze of thin threads by his head and on the left wall now, with no dusty sheet between them as S11 has; the fungi are pale tan plates, the lantern is small at the left wall's foot where S11's lies large and rusted before the slab, the journal pale with faint drawings, the cans orange.

Take 35 (Dec 6, 2026, 10:43 AM MT; the still drawn on `373bd416`, view `sideroom.test`, film tier, 424.15 s, sha256 `adc26c9f...`; `looks/take35-frame-of-the-page-film-sideroom-test-on-373bd416.webp`), beside S11, by eye, held near at the skeleton, unmarked, the three largest in one line: (1) the skeleton: his jacket stands open in a V over the ribs now, but its two edges are ragged steps, no lapel, collar or pocket is to be read, and his cloth is stuffed tubes of a mottled olive that reads as moss or felt, where S11's is a dull olive jacket that hangs in creases, with a collar, lapels, buttons and flapped pockets; his skull and bones are pale cream still, the skull blue-white where the ray strikes it, where S11's are brown and worn; and he sits small and far (the layout's and the camera's, ask 2); (2) the walls: the passage's walls and jambs are large smooth faces with dark gaps, the back wall flat pale grey stones under a hard white ray, where S11's stones are rough, pitted and mossed, each of its own tone, in a soft warm light; (3) the dressing: the webs are a pale haze of threads in the corner by his head, but hard white lines on the left wall, where S11's are soft dusty sheets; the fungi are pale tan plates, the lantern is small at the left wall's foot, the journal pale with faint drawings, the cans orange.

Take 34 (Dec 6, 2026, 10:15 AM MT; the still drawn on `02f7b8c3`, view `sideroom.test`, film tier, 429.81 s, sha256 `cc183810...`; `looks/take34-frame-of-the-page-film-sideroom-test-on-02f7b8c3.webp`), beside S11, by eye, held near at the skeleton, unmarked, the three largest in one line: (1) the skeleton: his sleeves and trouser legs are full now, a hand of bones lies on his thigh, feet with toes end his shins and the hat is found, a pale khaki hat with a crown on the bedroll's edge; but his cloth is lumpy stuffed tubes, mottled dark green like moss, with no collar, lapel, pocket or crease to be read, his chest is a square window of even pale ribs, and his skull and bones are smooth and pale cream, where S11's wears a dull olive jacket that hangs open in a V with a collar, lapels and flapped pockets over a rounded cage of brown ribs, creased trousers, and a brown worn skull with cheekbones and a jaw; and he sits small and far (the layout's and the camera's, ask 2); (2) the walls: the passage's walls and jambs are large smooth faces with dark gaps, their hewn skin hardly seen, the back wall flat pale grey under a hard white ray, where S11's stones are rough, pitted and mossed, each of its own tone, in a soft warm light; (3) the dressing: the webs are a pale haze of threads in the corner by his head now, but hard white lines on the left wall, where S11's are soft dusty sheets; the fungi are pale tan plates, the lantern is small at the left wall's foot, the journal pale with faint drawings, the cans orange.

Take 33 (Dec 6, 2026, 9:02 AM MT; the still drawn on `e4dc2c0f`, view `sideroom.test`, film tier, 415.51 s, sha256 `c0f506b5...`; `looks/take33-frame-of-the-page-film-sideroom-test-on-e4dc2c0f.webp`), beside S11, by eye, held near, unmarked, the three largest in one line: (1) the skeleton: the skull has two dark hollows, a dark nose and a row of teeth now and reads as a skull, but it is a smooth cream egg where S11's is brown and worn with cheekbones and a jaw; his limbs are thin lumpy tubes of a grey-green mottled cloth that reads as moss or felt, his shins bare sticks with a ball at each end and no feet, one small white hand, his chest a square window of even ribs, where S11's wears a dull olive jacket with a collar, lapels and flapped pockets, full sleeves down to large bony hands, one on the raised knee, creased trousers, and long feet of bones; and he sits small and far (the layout's and the camera's, ask 2); (2) the hat is a dark ring on the dark bedroll, hardly found, where S11's is a khaki hat with a dented crown and a wide brim lying large beside his hip; the bedroll is darker and stained now, nearer S11's dark olive; (3) the walls and the dressing as in take 32: smooth faceted jambs with thick black gaps, the back wall flat pale grey under a hard white ray, pale tan fungi, a few hard lines for webs where S11's are soft dusty sheets over him and the wall, a small lantern at the left wall's foot, a pale journal with faint drawings.

Take 32 (Dec 6, 2026, 7:36 AM MT; the still drawn on `4fc791a0`, view `sideroom.test`, film tier, 420.21 s, sha256 `10d0985e...`; `looks/take32-frame-of-the-page-film-sideroom-test-on-4fc791a0.webp`), beside S11, by eye, unmarked, the three largest in one line: (1) the skeleton reads as a bare pale figure of bone and tan cloth with no jacket to be told: no collar, no pockets, no folds, the trouser legs smooth tubes, its skull a smooth pale egg with a wide row of teeth, high on a ball of a neck, and it sits small and far (the size is the layout's and the camera's, ask 2), where S11's sits large in a dull olive jacket with a collar and a breast pocket, open over the ribs, in creased trousers torn off at the knee over bare shin bones, a hand on its knee, its skull brown and worn with deep dark hollows (corrected at the next look, held near, unmarked: this line said `boots` of S11 at first; S11's skeleton wears none); (2) the walls: both near jambs are smooth, faceted grey-brown blocks with thick black gaps between them and no moss, no pitting and no warm light on the left one, and the back wall is flat pale grey under a hard white ray, where S11's are rough, pitted, mossy blocks, the left jamb lit warm orange, the ray soft and dusty; (3) the dressing: the lantern is small and sits high at the left wall's foot where S11's lies large on the floor in front, in a heavy web; the journal's pages are pale with faint drawings and no lines of writing to be read at this size; the cans, the mug and the candle are hardly found; the hat is a low pale disc on the bedroll; the fungi are flat tan plates; no web hangs in the corners near the eye.

Take 31 (Dec 6, 2026, 5:53 AM MT; the still drawn on `6c1a792f`, view `sideroom.test`, film tier, 408.67 s, sha256 `15c8920b...`; `looks/take31-frame-of-the-page-film-sideroom-test-on-6c1a792f.webp`), beside S11, by eye, unmarked, the three largest in one line: (1) the skeleton's cloth is a dull olive with stains now, nearer S11's, but it is still a lumpy sack with thick soft limbs and no collar or pocket to be read, and his skull and bones are still one clean cream where S11's are stained brown (the stain on the bones hardly shows); he sits small and is seen from above between two huge jambs (the layout's and the camera's); (2) the things round him: the brackets on the walls are thick now but pale tan with a dark three-cornered notch in each rim, where S11's are dark brown above with pale rims; the lantern is browner but still orange, the two cans are still bright orange, the hat is a low dark shape on the bedroll that reads as a stain, and the webs are thinner but still hard white lines; the journal's writing is thick dashes where S11's is fine handwriting; (3) the walls beside the eye are large smooth stones with soft dark clouds, where S11's are rough hewn blocks, the near one lit warm orange, with moss in their joints (the hewn skin is this bake's and does not show; the stains and the moss are the look's sheet over the masks).

Take 30 (Dec 6, 2026, 4:27 AM MT; the still drawn on `87f21111`, view `sideroom.test`, film tier, 423.55 s, sha256 `d59275c2...`; `looks/take30-frame-of-the-page-film-sideroom-test-on-87f21111.webp`), beside S11, by eye, unmarked, the three largest in one line: (1) the skeleton's jacket and trousers are still a pale lumpy sack and his bones one clean cream as if of plastic, where S11's jacket is a dull olive with a collar, pockets and dark stains and its bones are stained brown (and he sits small and is seen from above between two huge jambs: the layout's and the camera's, ask 2 of the report); (2) the things round him: the lantern and the cans are bright orange, the hat is not to be told from the bedroll it lies on, the brackets on the walls are thin tan plates with dark three-cornered faults where they meet the wall, and the webs are hard white lines as of wire, where S11 has dark rusted iron, a darker felt hat, thick shelves that are dark above and pale along their rims, and fine grey threads; the journal's lines of writing and its two drawings do show, as thick dark dashes where S11's is fine handwriting; (3) the walls beside the eye have tight joints now and no pale strips along their edges, but they are large smooth stones with soft dark clouds and black notches at their corners, the hewn skin hardly to be read in this light, where S11's are coarse, pitted blocks warmed by the lantern; the back wall is pale grey and clean under a hard-edged white patch of light (the light and the sheet are the look's). Nothing here is called approved or finished; the rows read stand-in.

Take 29 (Dec 6, 2026, 3:03 AM MT; the still drawn on `0a46e782`, view `sideroom.test`, film tier, 404.54 s, sha256 `db39692b...`; `looks/take29-frame-of-the-page-film-sideroom-test-on-0a46e782.webp`), beside S11, by eye, unmarked, the three largest in one line: (1) the passage's walls beside the eye are large smooth slabs with wide black joints and pale strips along their edges, no hewn skin to be read on them, where S11's jambs are rough, pitted blocks, tightly laid and warmed by the lantern; (2) the skeleton's jacket and trousers are a lumpy pale sack of nearly the bone's own colour, with thick soft limbs, where S11's is a crisp olive jacket with a collar, fronts and creased sleeves over thin limbs (and he sits smaller and higher in the frame than S11's: the layout's and the camera's, ask 2 of the report); (3) the back wall is flat-faced blocks with thin joints now, the pillows of take 28 gone, but pale grey and clean under a hard-edged white patch of light, where S11's wall is dark, mossed and the ray soft (the light and the sheet are the look's). Nothing here is called approved or finished; the rows read stand-in.

Take 28 (Dec 6, 2026, 2:22 AM MT; the still drawn on `8651aa6d`, view `sideroom.test`, film tier, 396.65 s, sha256 `5f796425...`; `looks/take28-frame-of-the-page-film-sideroom-test-on-8651aa6d.webp`), beside S11, by eye, unmarked, the three largest in one line: (1) the passage's wall and jamb at the left fill near half of the frame as huge smooth bulging brown shapes with one hard slanted step between them, where S11's near stones are square rough blocks with straight joints, lit warm orange: neither the finer skin nor the stones' own tone of this take shows in the page (the bulge, the step and the faint skin are mine; the colour and the light are the look's); (2) the cell's back wall is rows of pale rounded pillows with wide dark joints under one hard white patch of light, where S11's blocks are flat-faced, dark, mossy and tight in their joints (the light is the look's; the pillow form is mine); (3) the skeleton sits small, seen from above (the layout's and the camera's), in a lumpy pale sack of a jacket, his ribs a ladder of even sticks, where S11's jacket is dark olive with a collar, pockets and folds and his ribs curve; the lantern and the cans are small orange drums. Nothing here is called approved or finished; the rows read stand-in.

Take 27 (Dec 6, 2026, 1:09 AM MT; the still drawn on `04968559`, view `sideroom.test`, film tier, 397.76 s, sha256 `3a883ba9...`; `looks/take27-frame-of-the-page-film-sideroom-test-on-04968559.webp`), beside S11, by eye, unmarked, the three largest in one line: (1) the passage's walls and jambs, which fill near half of the frame, are still smooth plain brown faces: the hewn, pitted skin of this take hardly shows in the page (a few shallow dents), where S11's near stones are rough, pitted and lit warm orange (the colour, the grain and the light are the look's; the skin is mine and is too faint); (2) one hard-edged white patch of light whitens the back wall and makes his cloth as pale as his bones, where S11's ray is soft and warm and his jacket dark olive (the look's light; the surface itself is named dark olive in the look's table); his jacket now stands open a little wider over the ribs, but he is still small, high and far at the left (his place and the camera are the layout's); (3) the floor is dark flat slabs: the cracked flags of this take do not show in the page, where S11's floor is broken, littered and mossy, and the lantern and the cans are small bright orange drums where S11's lantern lies large in the foreground, dark rust with glass and webs (the places are the layout's). Nothing here is called approved or finished; the rows read stand-in.

Take 26 (Dec 5, 2026, 11:54 PM MT; the still drawn on `513aa4b6`, view `sideroom.test`, film tier, 401.56 s, sha256 `604af9fd...`; `looks/take26-frame-of-the-page-film-sideroom-test-on-513aa4b6.webp`), beside S11, by eye, unmarked, the three largest in one line: (1) as before: he is small, high and far at the left of the frame between two huge dark jambs, where S11 looks at him from near across the floor (his place and the camera are the layout's); (2) the stone: large pale clean blocks under one hard-edged white patch of light, the floor dark flat slabs, where S11's wall is of smaller dark courses, stained and mossy under a warm soft ray, its floor broken and littered (colour and light are the look's; the size of the courses and the chips are mine); (3) his cloth is as pale as his bones and closed over him, where S11's jacket is dark olive and hangs open, and the lantern and the cans are small bright orange drums where S11's lantern lies large in the foreground, dark rust with glass and webs (the colour is the look's; the places are the layout's). His sleeves and trouser legs lie broader and limper than in take 25; at this size it hardly shows. Nothing here is called approved or finished; the rows read stand-in.

Take 25 (Dec 5, 2026, 10:20 PM MT; takes 24 and 25; the still drawn on `2f4e91e2`, view `sideroom.test`, film tier, 392.20 s, sha256 `67211271...`; `looks/take25-frame-of-the-page-film-sideroom-test-on-2f4e91e2.webp`), beside S11, by eye, unmarked, the three largest in one line: (1) as before: he is small, high and far at the left of the frame between two huge dark jambs, where S11 looks at him from near across the floor (his place and the camera are the layout's); (2) the stone is now flat close-set blocks as S11's, but pale, clean and under a hard white light, where S11's is dark, stained and mossy under a warm ray (colour and light are the look's), and no block is chipped or broken; (3) his jacket is a pale tight suit where S11's hangs open and dark, and the lantern and the cans are bright orange drums where S11's are dark rust with glass (the lantern's frame does not show at this size; the colour is the look's). The hat now reads as his jacket's cloth. Nothing here is called approved or finished; the rows read stand-in.

Take 23 (Dec 5, 2026, 8:58 PM MT; takes 22 and 23; the still drawn on `3602c5d6`, view `sideroom.test`, film tier, 385.55 s, sha256 `d8336ceb...`; `looks/take23-frame-of-the-page-film-sideroom-test-on-3602c5d6.webp`), beside S11, by eye, unmarked, the three largest in one line: (1) as before: he is small, high and far at the left of the frame between two huge dark jambs, where S11 looks at him from near across the floor, large in the middle, the journal broad before him (his place and the camera are the layout's); (2) the back wall's blocks are pale puffed pillows with broad dark joints in a hard light, where S11's are flat rough faces, close jointed, dark, wet and mossed (the light and the colour are the look's; the pillow shape is mine); the fungi now read as a cluster of shelves, as S11's do; (3) the lantern is a plain orange drum where S11's is a storm lantern with its glass and wire, lying on its side; his sleeves and trouser legs are smooth pale cloth with no crease, and the hat and the cans are bright orange where S11's are dark felt and rust (colour is the look's). Nothing here is called approved or finished; the rows read stand-in.

Take 21 (Dec 5, 2026, 7:42 PM MT; takes 20 and 21; the still drawn on `7e77efa6`, view `sideroom.test`, film tier, 380.86 s, sha256 `4292ae62...`; `looks/take21-frame-of-the-page-film-sideroom-test-on-7e77efa6.webp`), beside S11, by eye, unmarked, the three largest in one line: (1) as in take 19: he is small, high and far at the left of the frame between two huge dark jambs, where S11 looks at him from near across the floor, large in the middle (his place and the camera are the layout's); (2) the wall behind him is now worn and uneven at its joints, but it stands as pale clean pillows of stone in a hard light, where S11's blocks are dark, wet and mossed (stone and light are the look's), and the two webs by him read as stiff nets of straight thread, where S11's are torn soft sheets; (3) his jacket is a pale tight suit that does not hang open over his lap, the rags at his cuffs and the bones of his neck do not show at this size, and the hat, the lantern and the cans are bright orange where S11's are dark felt and rust. Nothing here is called approved or finished; the rows read stand-in.

Take 19 (Dec 5, 2026, 6:18 PM MT; gap 2 of take 18's line; the still drawn on `8dc50039`, view `sideroom.test`, film tier, 403.60 s, sha256 `a7ddc45c...`; `looks/take19-frame-of-the-page-film-sideroom-test-on-8dc50039.webp`), beside S11, by eye, unmarked, the three largest in one line: (1) as in take 18: he is small, high and far at the left of the frame on a pale bedroll, where S11 has him large in the middle, close behind the journal (his place and the camera are the layout's); (2) the folds of his jacket do not show at this size: his clothes still read as a smooth tight suit with no tear or rag, and no web lies over him; (3) the walls are large smooth blocks with no moss, wear or lit dust, and the lantern and the tins are not where S11 has them (stone and light are the look's). Nothing here is called approved or finished; the rows read stand-in.

Take 18 (Dec 5, 2026, 5:08 PM MT; gap 2 of take 17's line; the still drawn on `4fc594e0`, view `sideroom.test`, film tier, 392.40 s, sha256 `5ca71c79...`; `looks/take18-frame-of-the-page-film-sideroom-test-on-4fc594e0.webp`), beside S11, by eye, unmarked, the three largest in one line: (1) his chest is turned to the judged view now and its ribs show, but he is still small, high and far at the left of the frame on a pale bedroll, where S11 has him large in the middle, close behind the journal (his place and the camera are the layout's); (2) his clothes are a smooth tight sack with no fold, tear or rag, his skull's sockets are small, and no web lies over him; (3) the walls are large smooth blocks with no moss, wear or lit dust, and the lantern and the tins are not where S11 has them (stone and light are the look's). Nothing here is called approved or finished; the rows read stand-in.

Take 17 (Dec 5, 2026, 4:05 PM MT; the lead's note n3043; the still drawn on `f3374ce2`, view `sideroom.test`, film tier, 394.15 s, sha256 `f25a275e...`; `looks/take17-frame-of-the-page-film-sideroom-test-on-f3374ce2.webp`), beside S11, by eye, unmarked, the three largest in one line: (1) the stone and the light, which are the look's: smooth pale blocks under a hard beam where S11 has rough mossed courses in a warm haze; (2) the skeleton has a skull with sockets and teeth and an open cage now, but he sits side on to the judged view, small and high at its left, where S11 has him turned to the viewer with his chest open toward it, large in the middle; his hands are four straight pins, his jacket has no rag and no button, and no web lies over him; (3) the things about him are thin: the hat is a plain cone, the lantern a small drum, the tins and the mug stand far apart, and no bedroll lies rumpled under him. Nothing here is called approved or finished.

Take 12 (Dec 5, 2026, 9:37 AM MT; the lead's note n3010, point 5: the dressing; the still drawn on `aab4d7b5`, on which no four has run, `agent/look` at `9de8d1ab` in it; sha256 `53541c86...`; `looks/take12-frame-of-the-page-film-sideroom-test-on-aab4d7b5.webp`, at half its size), beside S11, by eye, unmarked, the three largest in one line: (1) the stone and the light, as in take 11: smooth pale blocks in an even brown light with a pale wash on the back wall, where S11 has rough dark mossy blocks, one warm shaft on the skeleton and the lantern's orange on the near jamb; (2) the skeleton, as in take 11: a smooth stiff doll where S11's slumps in ragged cloth with ribs and teeth; (3) the dressing: the fungi are heavy shelves now but stand as one straight pale column of flat discs, where S11's are a low dark cluster of ridged brackets; the webs are finer and hang, but stay a few threads where S11's are dense dusty sheets; the lantern is small and half hidden at the left jamb (its box), and the tins, mug and candle stand behind the right jamb from this camera. Smaller than before: the fungi's weight and the webs' sag.

Earlier, kept for the record: Take 11 (Dec 5, 2026, 7:29 AM MT, the still drawn on `24de1ccd`, which holds `agent/look` at `9de8d1ab` with its lantern row for area `7a`; sha256 `f1da4c59...`; `looks/take11-frame-of-the-page-film-sideroom-test-on-24de1ccd.webp`, at half its size), beside S11, by eye, unmarked, the three largest in one line: (1) the stone and the light: large smooth pale blocks in an even grey-brown light with a pale wash on the back wall, where S11 has rough dark mossy blocks, one warm shaft on the skeleton and the lantern's orange on the near jamb (the light is the look's, the blocks' faces are the room's); (2) the skeleton is a smooth doll with a smooth skull, sitting stiff with straight legs held off the floor, where S11's slumps in ragged cloth with eye holes, teeth and ribs, his legs lying on the floor and a hand on his thigh; (3) the things on the floor: the lantern is small and half hidden at the left jamb (S11: large, rusted, lying before the slab), one can where S11 has two cans, a mug and a candle, the fungi are pale thin shelves, and the webs are a few bright straight threads. Smaller than before: the hat reads as brown leather on the bedroll, and the web by the skull lies behind his head and shoulder.

Earlier, kept for the record: Take 10, the webs as threads (Dec 5, 2026, 5:18 AM MT, the still drawn on `505500e1`, on which no four has run; `agent/look` at `2535bb07` in it; sha256 `d53d1947...`; `looks/take10-frame-of-the-page-film-sideroom-test-on-505500e1.webp`, at half its size), beside S11, by eye, unmarked: gap 2 of take 9 below is smaller. Both webs draw as fine pale threads with the stone seen between them, one low at the left jamb over the lantern, one over the skull at the frame's top. What stays beside S11: the threads are few, even and straight (S11: dense, torn, sagging webs with dust in them), and the web over the skull stands higher than S11's, which hangs behind his head and shoulder. Gaps 1 and 3 of take 9 stand as written.

Take 9, the dressing (Dec 5, 2026, 5:08 AM MT, the still drawn on `2058a172`, green by its four, which holds `agent/look` at `2535bb07`, so without the look's later lantern row for area `7a`; sha256 `83d0a703...`; `looks/take9-frame-of-the-page-film-sideroom-test-on-2058a172.webp`, at half its size; `looks/take9-dressing-a-working-look-in-the-modelling-program.webp`, a working look in the modelling program, never a frame of the page), the three largest, by eye, side by side, unmarked:

1. The light and the stone, as in take 8: the whole frame is warm, flat and sand-coloured, with a pale cold patch on the back wall; S11 is dark, grey-green and mossed round one cold beam on the skeleton and the journal, with one orange face in the passage at the left. The passage's left wall and the right jamb fill the left third and the right fifth as pale stepped blocks.
2. The webs read wrong: both draw as pale, nearly closed sheets, one like a cloth hung at the left jamb's foot over the lantern, one like a white rag over the skull at the frame's top (S11: fine threads with the stone seen through them, low at the left and behind his head and shoulder). The threads' share of cover is too high for this light, or the surface draws its gauze closed; which of the two is UNKNOWN.
3. The things: the hat reads on the bedroll beside his hip, in the bedroll's colour (S11: a darker felt hat). The fungi read as small brown shelves, the stack on the back wall thinner and higher than S11's broad pale-edged stack over the tins. The fallen can lies on the slab at the right, half hidden by the right jamb, bent in from S11's place on the floor at the front right, where the walker's way runs. The skeleton still sits stiff with one knee raised, a smooth skull with no jaw of its own; the lantern is a small orange drum at the left edge (S11: a large rusted lantern with glass before the journal); the tins, the mug and the candle are hidden by the right jamb.

Earlier, kept for the record: Take 8 with the look's cold beam (Dec 5, 2026, 2:50 AM MT, the still drawn on `b78f6b32`, which holds `agent/look` at `73604bb3`; sha256 `d9f7afbc...`; `looks/take8-frame-of-the-page-film-sideroom-test-on-b78f6b32.webp`, at half its size), the three largest, by eye, side by side, unmarked:

1. The light: a cold pale light now lies on the back wall behind the skeleton, but the passage, the floor and the journal stay flat, warm and sand-coloured; S11 is dark round one cold beam that falls on the skeleton and the journal, with an orange wall in the passage at the left edge. The light is the look's.
2. The stone at the frame's edges, as in take 7: the passage's left wall and the right jamb fill the left third and the right fifth as pale stepped blocks with dark slots between them (S11: one rough face lit orange at the left, a narrow dark jamb at the right); no moss and no grey-green on the blocks.
3. The things: the skull is one shape now, with dark eye hollows, but a smooth egg with a small face: no jaw of its own, no teeth apart (S11: a skull with deep sockets and a grin). The skeleton sits stiff with one knee raised (S11: slumped, legs flat toward the camera). The lantern is a small orange drum at the left jamb's foot (S11: a large rusted lantern with glass before the journal). The tins, the mug and the candle are hidden by the right jamb. S11's hat, webs, bracket fungi and fallen can have no thing of the layout.

Newer looks: `looks/take7-frame-of-the-page-film-sideroom-test-on-4a1ada5e.webp`, the page's still of take 7 at the film tier, at half its size; `looks/take8-skull-a-working-look-in-the-modelling-program.webp`, a working look in the modelling program at take 8's skull, never a frame of the page.

Take 7 (Dec 5, 2026, 1:42 AM MT, the still drawn on `4a1ada5e`, sha256 `d9ebb3e5...`), the three largest, by eye, side by side, unmarked:

1. The light: flat, warm and sand-coloured over everything, as in take 4. S11 has a cold beam from the roof opening on the skeleton and the journal, dark round it, and an orange wall in the passage at the left edge. The light is the look's.
2. The stone at the frame's edges: the passage's left wall and the right jamb still fill the left third and the right fifth as pale stepped blocks with dark slots between them (S11: one rough face lit orange at the left, a narrow dark jamb at the right). The blocks carry no moss and no grey-green; the knobs of take 4 are gone.
3. The things: the skeleton now wears jacket and trousers and shows ribs, but sits like a jointed figure with one knee raised (S11: slumped, legs flat and crossed toward the camera), and its skull reads as a cap over a small face (take 8 builds the skull as one shape; not seen on the page yet). The lantern is a small orange drum at the left jamb's foot (S11: a large rusted lantern with glass and frame before the journal). The tins, the mug and the candle are hidden by the right jamb. The journal's pages show drawings now. S11's hat, webs, bracket fungi and fallen can have no thing of the layout.

Take 4 (Dec 5, 2026, 12:11 AM MT, the still drawn on `03976d3c`, sha256 `964b5c3f...`), the three largest, by eye, side by side, unmarked:

1. The light: flat, warm and sand-coloured over everything. S11 has a cold beam from the roof opening on the skeleton and the journal, dark round it, and an orange wall in the passage at the left edge. The light is the look's.
2. The skeleton reads as a figure of sticks: thin bare limbs, a smooth skull without dark eye hollows, a jacket with no folds and no collar; S11's sits slumped in the corner in a whole jacket and trousers, the hat beside him. The journal's pages are bare (S11: drawings and writing), and the lantern is a small rust-coloured drum without its glass and frame read.
3. The stone: the passage's walls and the two jambs fill the left third and the right fifth of the frame as large stepped blocks with open dark joints (S11: a tight flat face at the left edge, a narrow jamb at the right; the layout's jamb, right of the camera, stands 0.47 m to the camera's right, MEASURED from the layout); the cushions of moss stand as five-sided knobs on the walls; no green on the blocks' faces. S11's hat, webs, bracket fungi and fallen can have no thing of the layout.

Take 5 answers part of 2 (sleeves and trousers) and of 3 (tufts only at the walls' feet, tighter joints near the camera); its pair is not drawn yet.

Take 2 (Dec 4, 2026, 9:41 PM MT, the still drawn on `3c36ba3d`), the three largest, by eye, side by side, unmarked:

1. The stone is sand-coloured and even, with no moss and no grey-green; S11's blocks are grey-green, wet and mossed. MEASURED on `52ce15a9`: `tests/world/tables.test.ts` is red with "sideroom/: no unit names a table": the look's list of the units' tables (`src/world/config-paths.ts`) does not name this unit's yet, so these files are drawn without their sheets. UNKNOWN how much of this gap that is until the line stands.
2. No cold beam from the roof opening, no dark, no orange wall in the passage: the room is lit flat and warm. The light is the look's.
3. The skeleton, the bedroll and the journal are grey boxes (held, above). The blocks of the near jamb and of the passage stand large in the frame, 0.7 m from the camera.

Take 1 (9:32 PM MT, on `f2807bb1`): the blocks were large and pillow-round with wide dark joints; take 2 made the joints tighter and the faces flatter.

What is drawn outside its box, by the same note's point 3 (MEASURED from the baked files, bake `b7ae33f2`, held): the skeleton sits against the left wall with his legs toward -z and leaves his box by 0.880 m toward -z; the journal lies with its spine toward the camera and leaves its box by 0.048 m toward +z and toward -z. The walker's rig, through the whole take played on `52ce15a9`, comes no nearer than 1.605 m to the skeleton and 0.532 m to the journal (flat distance); nothing is bent in.

## Where the script lies

The script imports `bpy`, so it is not on this branch. It lies on the branch `agent/walk-rooms-bake`, which is never merged into `main`. That branch was begun from `agent/scenes-far-bake` at `d07864b1`, for the hall's script.

- branch `agent/walk-rooms-bake`, commit `d5b6469d` (take 1)
- `pipeline/blender/sideroom/build.py`: the script. It runs the hall's script (`pipeline/blender/roots/build.py`, of `scenes_far_builder`, as it stands at that commit) as a file of its own folder for the stone, and hands it the cell's things (the raised slab, the lantern, the cans and the mug) between its stone and its writing, so that one table names every file.
- `pipeline/blender/sideroom/shapes.json`: every shape number the script uses, each the build's starting number, each with a note.

## What it reads

`config/showcase.json` (the seed, the path of the layout, the tiers), `world/layout.json` (the area of the unit: every solid's box), `world/inventory.json` and `config/look.json` (the surface names the look holds: a file that would wear another is written into `held/` and is not handed in). It opens no picture.

## The command

Blender 4.5.17 LTS for Linux (`blender-4.5.17-linux-x64.tar.xz`, sha256 `b7d09d1aa7c346fed1e56390e815dbf1589d47324734fbad9e2007fe75ca0b8d`, from https://mirrors.ocf.berkeley.edu/blender/release/Blender4.5/, the archive `pipeline/blender/boardwalk/RECIPE.md` names), unpacked under `.tools/`, which git ignores. In the bake branch's worktree:

```
blender -b --python pipeline/blender/sideroom/build.py -- --out <folder>
```

`<folder>` lies outside git (`out/work/sideroom/models1`). About 2 seconds. One run writes both sets. MEASURED (Dec 4, 2026, 9:24 PM MT): two runs on one machine wrote the same bytes of 44 of 44 files. UNKNOWN: the same bytes on another machine.

## What it writes

- `models.json`: the table. Each file with its part, its surface names, its triangles, its bytes and its sha256.
- 22 files, one for each thing: the full set 17,054 triangles and 1,002,120 bytes, the smaller set 12,534 triangles and 791,932 bytes.
- Every file is binary glTF 2.0, in the frame of `world/layout.json`, metres, +y up, standing at its place with no pose, inside its own thing's box (the most a point stands out of it: 0.080 m, MEASURED; `units.sideroom.build.proudM` holds every file).

## What is not built

The water in the passage. (Until take 4 the skeleton, the bedroll and the journal, and until take 6 the candle stub, were not handed in: `config/look.json` held no surface for bone, canvas, paper or wax before the merge of `agent/look` at `398c6a3e`.) The bracket fungi on the back wall and the webs that S11 shows are dressing and no thing of the layout: not begun.

## What these files are not

Shapes with a surface name and masks, no colour of their own: the surfaces and the light are the look's. No point and no solid of the layout moves; the walk reads the layout's boxes as before.

## Take 2 (Dec 4, 2026, 9:36 PM MT)

- branch `agent/walk-rooms-bake`, commit `40e4e6e3`; the same command as take 1.
- What changed: the side room's own stone numbers in `shapes.json` (`stone.take2Note`): tighter joints, flatter faces, smaller worn edges, fewer chips.
- 22 files, one for each thing: the full set 17,713 triangles and 1,032,168 bytes, the smaller set 12,653 triangles and 797,680 bytes.
- Held, not handed in: `bedroll.glb`, `journal-on-the-raised-slab.glb`. Their surfaces (`khaki-canvas`, `stained-paper`, `journal-leather`) are no names of `config/look.json` yet.
- Later the same evening (bake `b7ae33f2`): the look's own names, as `look_builder` gave them at 10:01 PM MT: `bone`, `khaki-cloth`, `journal-paper`, `journal-leather`, `candle-wax`. The held files wear them: `bedroll.glb`, `journal-on-the-raised-slab.glb`, `skeleton-sitting-against-the-back-wall.glb`. The 44 handed-in files keep their bytes.

## Take 3 (Dec 4, 2026, 10:59 PM MT)

- branch `agent/walk-rooms-bake`, commit `d5e540db`; the same command as take 1.
- What changed: one row more in `shapes.json` (`stone.faces`, `^Cell (back wall|wall,)`): the cell's three walls in courses of 0.24 to 0.3 m and blocks of 0.35 to 0.65 m. ESTIMATED by eye from S11, unmarked: the seated skeleton (0.85 m in the layout) stands a little over three courses high. The passage's walls keep the inventory's larger blocks.
- 22 files: three made anew (`cell-back-wall.glb`, `cell-wall-left-of-the-camera.glb`, `cell-wall-right-of-the-camera.glb`), the other 19 the same bytes in both sets (MEASURED). The full set 22,331 triangles and 1,312,944 bytes, the smaller set 17,505 triangles and 1,088,940 bytes.
- Held, not handed in: `bedroll.glb`, `journal-on-the-raised-slab.glb`, `skeleton-sitting-against-the-back-wall.glb`, as before.

## Take 4 (Dec 5, 2026, 12:03 AM MT)

- branch `agent/walk-rooms-bake`, commit `85f74f27`; the same command as take 1.
- What changed: the skeleton, the bedroll and the journal are handed in: the look's surfaces `bone`, `khaki-cloth`, `journal-paper` and `journal-leather` came with the merge of `agent/look` at `398c6a3e` (green by its four, `look_builder`'s mail of Dec 4, 2026, 11:54 PM MT; the lead's note n2770, point 2). The skeleton has a face of four bands of bone, a nose bone, six ribs and a breastbone. More moss on the stone (`stone.take4Note`): faceLow01 0.3 to 0.55, jointHigh01 0.35 to 0.55, patchM 0.7 to 0.45.
- The skeleton is drawn 0.880 m out of his box toward -z (MEASURED), by `units.sideroom.build.leavesM` (the lead's note n2750, ruling 2); the journal 0.048 m, inside `proudM`.
- 25 files. The full set 26,173 triangles and 1,500,036 bytes, the smaller set 19,229 triangles and 1,196,520 bytes. Held: nothing.
- Their three rows stay `stand-in` and name their made files.

## Take 5 (Dec 5, 2026, 12:22 AM MT)

- branch `agent/walk-rooms-bake`, commit `f873d437`; the same command as take 1.
- What changed (`stone.take5Note`, `things.skeleton.clothLongNote`): the cushions of moss stand only in the walls' lowest joints (growth.belowM 2.4 to 0.7, perM 1.5 to 3, smaller and flatter, seven sides); the passage's two walls and the jambs take joints, steps, edges and lean of their own, smaller (`stone.faces`, `of`); the skeleton's sleeves run on over 0.8 of the forearm and his trousers over 0.78 of the shin.
- 25 files. The full set 30,256 triangles and 1,682,464 bytes, the smaller set 23,274 triangles and 1,377,484 bytes. 8 files new, 17 the same bytes as take 4 (MEASURED). Held: nothing.
- The skeleton leaves his box by 0.880 m toward -z, the journal by 0.048 m, the bedroll by nothing (MEASURED, as take 4).
- Every row stays `stand-in` and names its made files.

## Take 6 (Dec 5, 2026, 12:27 AM MT)

- branch `agent/walk-rooms-bake`, commit `366e2868`; the same command as take 1.
- What changed (`things.tins.candle`): the candle stub among the cans, a short turned stub with a spread foot and a sunk top, of the look's `candle-wax`.
- 25 files. The full set 30,344 triangles and 1,690,476 bytes, the smaller set 23,329 triangles and 1,383,440 bytes. 1 file new, 24 the same bytes as take 5 (MEASURED). Held: nothing.
- Every row stays `stand-in` and names its made files.

## Take 7 (Dec 5, 2026, 1:24 AM MT)

- branch `agent/walk-rooms-bake`, commit `745f6c6e`; the same command as take 1.
- What changed, for the gaps of take 5 beside S11: `things.skeleton.face` (the skull turned toward the passage; the eye and nose hollows as flat rounds whose masks shut the skin, so that the look keeps `surfaces.hollowDarken01` of their light; a dark skin behind the ribs); `things.journal.writing` (lines of writing, an arch on one page and two ringed rounds on the other, as thin strips of the paper just over the pages, dark by the same shut masks); `stone.take7Note` (the passage's walls and jambs: `chipShare01` 0.04, `brokenShare01` 0).
- 25 files. The full set 30,960 triangles and 1,761,052 bytes, the smaller set 23,945 triangles and 1,454,028 bytes. 6 files new, 19 the same bytes as take 6 (MEASURED). Held: nothing.
- Every row stays `stand-in` and names its made files.

## Take 8 (Dec 5, 2026, 1:42 AM MT)

- branch `agent/walk-rooms-bake`, commit `55aa403c`; the same command as take 1.
- What changed, after the working look of take 7 in the modelling program (the turned skull with its bands read as a cap with a brim): `things.skeleton.skull` in `shapes.json`: the skull as one shape, a ball drawn out by a field (the brain case, the face down to the chin, the hollows of the eyes and the nose shut by the mask, the brow, the cheekbones, the temples, the line of the teeth). The turned skull, its arcs and its flat rounds are not built while the key stands.
- 1 files new, 24 the same bytes (MEASURED). 25 files. The full set 32,700 triangles and 1,816,236 bytes, the smaller set 24,079 triangles and 1,453,040 bytes.
- Not seen yet on the page: the still of take 7 was the newest when this was written; the working look in the modelling program shows two eye hollows and a nose hollow on an egg of bone, still smoother than a skull (no jaw of its own, no teeth apart).

## Take 9 (Dec 5, 2026, 4:00 AM MT)

- branch `agent/walk-rooms-bake`, commit `be335d65`; the same command as take 1.
- What changed, on the lead's note n2930 point 5 (S11's hat, webs, fungi and can are dressing, built in the room's folder at the places the picture shows, with no thing added to the layout and no way made narrower): `things.dressing` in `shapes.json`.
- The hat: a round brim and a low dented crown, `khaki-cloth`, in `bedroll.glb`, on the bedroll beside his hip on the side toward the passage, at about x -6.50, z -36.45. It stands 0.109 m over the bedroll's box (MEASURED), under `proudM` 0.15.
- The fallen can: a can on its side, `rusted-tin`, in `raised-slab.glb`, on the slab right of the journal beside the standing tins. S11 has it on the floor at the front right; there the layout has the walker's way through the opening, so it is bent in onto the slab (the lead's note n2700). This is a gap beside the picture and is named in the mail.
- The bracket fungi: five shelves in `cell-back-wall.glb` right of the middle over the tins, two in `cell-wall-left-of-the-camera.glb` beside the skull, `bracket-fungus`.
- The webs: one in `cell-wall-left-of-the-camera.glb` in the corner between the left jamb, the left wall and the lantern; one in `skeleton-sitting-against-the-back-wall.glb` behind his skull, inside the 0.881 m his file already leaves its box by (its top stands 0.765 m over his box, MEASURED). `spider-web`, threads and a thin gauze by the colour's fourth value.
- No thing is added to `world/layout.json`, no solid moves, `leavesM` keeps its one entry and its number. The walker's deepest step into the cell on this head's take is tick 26,992 at x -5.213, z -36.871 (MEASURED from the take by code); the nearest dressing to him flat is the can, about 0.32 m from the side of his body (worked out by hand from the two places: STATED), the corner web about 0.54 m.
- 5 files new, 20 the same bytes (MEASURED). 25 files. The full set 34,988 triangles and 1,932,456 bytes, the smaller set 24,943 triangles and 1,507,916 bytes.
- Not seen yet on the page when this was written; the working look in the modelling program shows the hat, the can, both fungi and the corner web, and the web behind the skull only as a pale edge at the top of the frame.

## Take 10 (Dec 5, 2026, 5:10 AM MT)

- branch `agent/walk-rooms-bake`, commit `30fd7aac`; the same command as take 1.
- What changed, after the page's still of take 9 on `2058a172` (gap 2 at the head: both webs drew as pale, nearly closed sheets, since the look draws a whole sheet of `spider-web` as a veil): `things.dressing.webs[].strandM` 0.008 in `shapes.json`. With the key only threads are built: a strip that wide along each spoke to a hold and along each ring, and nothing between them. The holds, the hubs and the files are take 9's.
- The web behind the skull stands 0.769 m over his box (MEASURED), inside the 0.881 m of `leavesM`. No thing is added to the layout, no solid moves, no way is made narrower.
- 2 files new, 23 the same bytes (MEASURED). 25 files. The full set 34,988 triangles and 1,982,852 bytes, the smaller set 24,943 triangles and 1,531,436 bytes.
- No four has run on the head that holds take 10; the four of 4:00 to 4:47 AM MT ran on `2058a172`, which holds take 9.

## Take 11 (Dec 5, 2026, 7:07 AM MT)

- branch `agent/walk-rooms-bake`, commit `ecffabfb`; the same command as take 1.
- On the lead's note n2940 of Dec 5, 2026, 6:01 AM MT (point 5: the dressing; the side room toward S11), for gap 3 of the still of take 9 and what stayed of the still of take 10. Numbers in `shapes.json` only; no line of the bake's code changes.
- The skeleton (`things.skeleton.joints`): his left knee lower (0.3 to 0.17 m over the floor) and that leg a little longer along the floor, so that both legs lie nearly flat toward the slab.
- The bracket fungi (`things.dressing.fungi`): broader shelves (up to 0.2 m along the wall), the stack on the back wall closer together and lower; each stands out of its wall by its radius times `out01`, under `proudM`.
- The hat (`things.dressing.hat.material`): `sheath-leather`, darker than the bedroll it lies on.
- The web behind the skull (`things.dressing.webs[1]`): its hub and holds lower, between the left wall, the back wall, his shoulder and his skull.
- No thing is added to `world/layout.json`, no solid moves, `leavesM` keeps its one entry and its number, no way is made narrower.
- 4 files new, 21 the same bytes (MEASURED). 25 files. The full set 34,988 triangles and 1,984,196 bytes, the smaller set 24,943 triangles and 1,532,780 bytes.

## Take 12 (Dec 5, 2026, 9:17 AM MT)

- branch `agent/walk-rooms-bake`, commit `cbeddf58`; the same command as take 1.
- On the lead's note n3010 of Dec 5, 2026, 9:06 AM MT (point 5: the side room's dressing), for gap 3 of the still of take 11 (`thin pale fungi, few bright straight web threads`). Numbers in `shapes.json` only; no line of the bake's code changes.
- The bracket fungi (`things.dressing.fungi`): each shelf 1.6 times thicker and 1.15 times broader; each stands out of its wall by its radius times `out01`, under `proudM`.
- The webs (`things.dressing.webs`): seven rings in the place of four, threads 0.005 m in the place of 0.008 m, hung deeper between their spokes (`scallop01` 0.32, `sagM` 0.06).
- The hat and the fallen can stand as in take 11. The lantern keeps to its box of the layout (0.3 by 0.15 by 0.2 m), so it stays smaller than S11's.
- No thing is added to `world/layout.json`, no solid moves, `leavesM` keeps its one entry and its number, no way is made narrower.
- 3 files new, 22 the same bytes (MEASURED). 25 files. The full set 35,468 triangles and 2,040,852 bytes, the smaller set 25,103 triangles and 1,551,664 bytes.

## Take 13 (Dec 5, 2026, 12:12 PM MT)

- branch `agent/walk-rooms-bake`, commit `e4b2a2f5`; the same command as take 1.
- On the lead's note n3030 of Dec 5, 2026, 11:45 AM MT (A; point 4), for gap 2 of the still of take 12 (`a smooth stiff doll`). Numbers in `shapes.json` only; no line of the bake's code changes.
- The skeleton (`things.skeleton.joints`, `skullLean`): he slumps, as S11 has him: the chest 0.05 m lower and 0.05 m farther out from the wall, a little toward his left; the shoulders lower and rolled forward; the head sunk forward on its neck and tipped down.
- He leaves his box by 0.8802 m at the most, as in take 12 (MEASURED from the made file against the layout's box; `units.sideroom.build.leavesM` allows 0.881 m). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 1 files new, 24 the same bytes (MEASURED). 25 files. The full set 35,468 triangles and 2,040,852 bytes, the smaller set 25,103 triangles and 1,551,664 bytes.

## Takes 14 and 15, handed in as one (Dec 5, 2026, 1:37 PM MT)

- branch `agent/walk-rooms-bake`, commit `6e5d439f`; the same command as take 1.
- On the lead's note n3040 of Dec 5, 2026, 1:16 PM MT (worst first: the side room's skeleton), for gap 2 of the still of take 13 (`a smooth doll; the jacket a plain tube`).
- Take 14, the jacket as a body (`things.skeleton.body`): in the place of the turned tube, at each share of the line from pelvis to chest half its width across the shoulders and half its depth from breast to back: the hips, the waist drawn in, the shoulders broad and flat, the collar drawn in to the neck; its two ends shut by fans of triangles. The ribs, the breastbone and the dark of the open jacket lie on this body's own round.
- Take 15, the open jacket (`body.front`): on either side of the opening a front turned back, a breast pocket with its flap and a lower pocket, each a raised piece on the body's round, and a collar, a roll round the neck that dips toward the breast. The opening is narrower (`face.ribs.halfDeg` 30, `face.chest.halfDeg` 33). The sleeves and the trouser legs (`folds`): rings every 0.022 m whose girth swells and draws in, which sag a little off their line.
- He leaves his box by 0.8802 m at the most, as in take 13 (MEASURED from the made file against the layout's box; `units.sideroom.build.leavesM` allows 0.881 m). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 1 files new, 24 the same bytes (MEASURED). 25 files. The full set 40,388 triangles and 2,247,512 bytes, the smaller set 26,021 triangles and 1,599,244 bytes.

## Take 16 (Dec 5, 2026, 2:42 PM MT)

- branch `agent/walk-rooms-bake`, commit `7da932f9`; the same command as take 1.
- On the lead's note n3040 of Dec 5, 2026, 1:16 PM MT (the skeleton first), for gap 2 of the still of take 15 (`the legs are two thick straight pipes where S11 has one knee up and the shin bones bare`). Numbers in `shapes.json` only; no line of the bake's code changes.
- The skeleton (`things.skeleton.joints`: kneeL, ankleL, toeL, handL; `trouserM`; `trouserLong01`): the left knee is raised, the left hand lies on that thigh, the trouser legs are thinner and end halfway down the shins.
- He leaves his box by 0.8802 m at the most, as in take 15 (MEASURED from the made file against the layout's box; `units.sideroom.build.leavesM` allows 0.881 m). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- Seen in a working look in the modelling program only: no frame of the page is drawn of this take yet.
- 1 files new, 24 the same bytes (MEASURED). 25 files. The full set 40,076 triangles and 2,235,448 bytes, the smaller set 25,971 triangles and 1,596,980 bytes.

## Take 17 (Dec 5, 2026, 3:56 PM MT)

- branch `agent/walk-rooms-bake`, commit `12d41a2b`; the same command as take 1.
- On the lead's note n3043 of Dec 5, 2026, 3:31 PM MT (in its order: the skull's sockets and teeth, the open rib cage), for gap 2 of take 16 (`the skull has no sockets and no teeth cut into it, the ribs are a ladder of bars on a trunk where S11 has an open cage with the spine behind it`).
- The skull (`things.skeleton.skull`, see `take17Note`): finer `cuts`; `sharp` (a hollow's floor flat, its wall steep); a rim round each eye (`rim01`, `rimWide`); the eyes' and the nose's hollows each with a width across and a width up; the cheek fallen in under its bone (`hollow01`); the jaw's corners (`more`); `teeth`: each tooth a peg of its own, an upper row and a lower one, the dark line of the bite between.
- The chest (`things.skeleton.body.cage`): the jacket's faces over the chest are left out (the body has 24 sides now, so that the opening is 45 degrees to each side); inside lie a dark bowl (the look's blue mask shuts its skin), the bones of the back, ten ribs to each side that fall as they go round, the lowest ending free, and the breastbone. The jacket's turned-back fronts and pockets stand further round (`body.front`). The ribs, the breastbone and the dark of `things.skeleton.face` are no longer built.
- He leaves his box as in take 16 (MEASURED from the made file against the layout's box; `units.sideroom.build.leavesM`). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 1 files new, 24 the same bytes (MEASURED). 25 files. The full set 48,964 triangles and 2,571,636 bytes, the smaller set 27,067 triangles and 1,645,952 bytes.

## Take 18 (Dec 5, 2026, 4:59 PM MT)

- branch `agent/walk-rooms-bake`, commit `4254f259`; the same command as take 1.
- For gap 2 of the still of take 17 beside S11 (`he sits side on to the judged view, where S11 has him turned to the viewer with his chest open toward it`).
- The skeleton (`things.skeleton.body.twistDeg`; joints shoulderL, shoulderR, elbowL, elbowR; see `take18Note`): the chest is turned about the trunk's own line toward the passage, the shoulders and the elbows go round with it. He stays seated against the left wall with his legs toward -z, as the lead's note n2700 has him.
- His hands (`things.skeleton.hand`, see its `note`): from each wrist the bones of the palm spread, on each a finger of three bones curled toward the floor, a knob at each joint, the first the thumb; the four pins of `fingers` are not built while that key stands.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 1 files new, 24 the same bytes (MEASURED). 25 files. The full set 49,460 triangles and 2,605,916 bytes, the smaller set 27,553 triangles and 1,680,396 bytes.

## Take 19 (Dec 5, 2026, 5:59 PM MT)

- branch `agent/walk-rooms-bake`, commit `42403321`; the same command as take 1.
- For gap 2 of the still of take 18 beside S11 (`his clothes are a smooth tight sack with no fold`).
- The skeleton's jacket (`things.skeleton.body.folds`, see its `note`; `cuts`, `roughCuts`, `rings`): folds run round it in two waves, whole where the cloth is bunched over the hips and fainter over the chest; the lapels, pockets and collar ride on the folded cloth; more rings along the trunk so that the folds have something to stand on; the belly a little flatter.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 1 files new, 24 the same bytes (MEASURED). 25 files. The full set 50,528 triangles and 2,648,220 bytes, the smaller set 27,621 triangles and 1,683,156 bytes.

## Take 20 (Dec 5, 2026, 7:13 PM MT)

- branch `agent/walk-rooms-bake`, commit `ad0c7c91`; the same command as take 1.
- On the lead's note n3044 (the worst place of my own area beside its picture), for gap 2 of the still of take 19 beside S11 (`his clothes read as a smooth suit; no torn rag hangs off him`) and the working look of take 19 (`sausage limbs, a tight vest, the skull sunk on the shoulders with no neck`).
- Torn cloth (`things.skeleton.rags`, see `take20Note`): each sleeve and each trouser leg ends in four-cornered tongues of cloth with a torn end, drooping toward the floor and held over it.
- The neck (`things.skeleton.neck`; `joints.skull`): the skull stands higher, on round bones one on another between the collar and the skull. He stays slumped in the chest (the lead's note n3030).
- Deeper folds on the sleeves and trouser legs (`folds.amp01`, `ridge01`, `sagM`); the turned-back fronts, the pockets and the collar prouder (`body.front`).
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 1 files new, 24 the same bytes (MEASURED). 25 files. The full set 51,056 triangles and 2,676,364 bytes, the smaller set 27,853 triangles and 1,698,156 bytes.

## Take 21 (Dec 5, 2026, 7:23 PM MT)

- branch `agent/walk-rooms-bake`, commit `9f1b39c9`; the same command as take 1.
- On the lead's note n3044, for gaps 2 and 3 of the still of take 19 beside S11 (`the webs are a few threads`; `the walls are smooth blocks`).
- The webs (`things.dressing.webs`, see each `take20Note` and the third's `note`): a second web on the skeleton's right, the side the judged view sees, from his skull and shoulder to the left wall beside and over him; all three of twelve rings of thinner threads. Threads still: the look draws a whole sheet of this surface as a veil.
- The stone (`stone`, see `take21Note`): wider open joints, faces farther before and behind their neighbours', rounder worn edges, deeper wear over a shorter length, more and deeper knocked corners and broken edges. Every face stays within `units.sideroom.build.proudM` of its box (the room's own test measures it).
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 21 files new, 4 the same bytes (MEASURED). 25 files. The full set 52,541 triangles and 2,871,432 bytes, the smaller set 28,072 triangles and 1,725,524 bytes.

## Take 22 (Dec 5, 2026, 7:47 PM MT)

- branch `agent/walk-rooms-bake`, commit `005ffb18`; the same command as take 1.
- On the lead's note n3045, for gap 3 of the still of take 21 beside S11 (`his jacket is a pale tight suit that does not hang open over his lap`).
- The jacket (`things.skeleton.body.front.skirt`, see `take22Note`): below the waist a loose front hangs on either side of the opening, standing off the hips more toward its hem, the hem in waves. One optional key of the bake's code. By eye in a working look in the modelling program: two fronts fall beside his belly; they are smooth and thick still.
- The bedroll (`things.bedroll`, see `take22Note`): deeper and shorter wrinkles and a third fold. Numbers only.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 2 files new, 23 the same bytes (MEASURED). 25 files. The full set 52,845 triangles and 2,888,376 bytes, the smaller set 28,120 triangles and 1,728,668 bytes.

## Take 23 (Dec 5, 2026, 8:38 PM MT)

- branch `agent/walk-rooms-bake`, commit `24385dc8`; the same command as take 1.
- The webs: five rings, some of their spans torn out (`torn01`), the rings sagging and wobbling (`ringSagM`, `wobble01`), threads hanging from the spokes (`drips`).
- The hat (`slouch`): the crown oval, pinched and creased along its top, the brim lifted in two waves and curled up at its sides; it stays inside its turned outline.
- The back wall's fungi: seven shelves, each set to one side of the one under it. Numbers only.
- The cans: `ribs` rings pressed into the walls of the tins and of the fallen can; the smaller set keeps the plain wall.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 6 files new, 19 the same bytes (MEASURED). 25 files. The full set 57,341 triangles and 3,270,440 bytes, the smaller set 28,200 triangles and 1,734,072 bytes.

## Take 24 (Dec 5, 2026, 9:51 PM MT)

- branch `agent/walk-rooms-bake`, commit `815ea857`; the same command as take 1.
- The skeleton's sleeves and trouser legs (`folds.creases`): rows of sharp valleys that wind round each limb, each running only part of the way round, deeper near the elbow and the knee; a ring every `stepM` and `sides` points round, so that a valley has points to stand on. The cloth is only drawn in: nothing stands farther out than in take 23. The smaller set keeps the soft folds alone. In the working look the limbs read as crumpled cloth; the first numbers read as a row of soft rings and were changed.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 1 files new, 24 the same bytes (MEASURED). 25 files. The full set 66,809 triangles and 3,618,448 bytes, the smaller set 28,200 triangles and 1,734,072 bytes.

## Take 25 (Dec 5, 2026, 10:00 PM MT)

- branch `agent/walk-rooms-bake`, commit `32ce0e26`; the same command as take 1. (Three notes of the bake were reworded after it at `277c97fe`; no number changed.)
- On the lead's note n3045 of Dec 5, 2026 (the worst fault of my part beside its picture), for the gaps of the still of take 23 and of the working look of take 24 beside S11: `the walls are pale pillows with wide dark joints where S11's are flat close-set blocks`; `the lantern is a small pale can where S11's is a storm lantern with a frame`; `the hat is dark where S11's is the cloth of his jacket`; `his limbs are stuffed sausages with sharp corners at the elbow and the knee, where S11's cloth hangs empty on the bone`.
- The stone of the walls, the floor and the roof: the joints between blocks narrower and the blocks' edges sharper (`jointM` 0.007 to 0.02, `edgeM` 0.005 to 0.014), and in the full set a fine grain on the faces (`fineM` 0.006 at `fineScaleM` 0.2, on cells of `cellM` 0.14). Nothing stands farther out than `units.sideroom.build.proudM`.
- The lantern (`frame`): two side tubes from its foot to its cap and a wire handle fallen to one side, in the look's rusted tin, within its thing's box. It reads as a storm lantern in the working look; it is small in the judged view.
- The hat wears the look's `khaki-cloth` in the place of the dark leather. Two lines read against each other and both are named: this recipe's take 11 (`the hat in the look's dark leather`, the builder's own choice then) and the look's own note on `khaki-cloth` (`the explorer's jacket and trousers, the hat and the bedroll`). The look's line holds (the look is the surfaces' owner; S11's hat is of his jacket's cloth).
- His sleeves and trouser legs (`folds.limp`): the cloth's line is eased round each bend over `roundM` 0.05 to either side; where a limb lies along the ground its cloth is `flat01` 0.6 as deep as its radius and `wide01` 1.2 as wide, and hangs `hangM` 0.006 under its line; a limb that stands upright stays round. The soft swell is calmer (`amp01` 0.16 to 0.07) and the sharp folds finer and fewer at the joints (`creases.sharp` 4 to 6, `creases.bunch` 1.2 to 0.9; `creases.M` stays 0.012).
- What the working look still shows beside S11, in plain words: his limbs are still smooth tubes, only flatter; his jacket is a closed padded suit with a window on the ribs where S11's is an open jacket with lapels, pockets and buttons hanging off the shoulders; the skull is smooth.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 23 files new, 2 the same bytes (MEASURED). 25 files. The full set 83,052 triangles and 4,317,028 bytes, the smaller set 28,349 triangles and 1,740,844 bytes.

## Take 26 (Dec 5, 2026, 11:35 PM MT)

- branch `agent/walk-rooms-bake`, commit `1c1b65d4`; the same command as take 1.
- On the lead's note n3045 of Dec 5, 2026, for gap 3 of the still of take 25 beside S11 (`his jacket is a pale tight suit where S11's hangs open`) and the working look (`his limbs are smooth tubes, only flatter`).
- His cloth: `sleeveM` 0.046 to 0.05, `trouserM` 0.052 to 0.058; where a limb lies its cloth is `limp.wide01` 1.35 as wide and `flat01` 0.42 as deep as its radius (1.2 and 0.6 before). The first numbers tried (`sleeveM` 0.058, `trouserM` 0.066, `creases.M` 0.018) made a padded suit of rings in the working look and were taken back; `creases.M` stays 0.012.
- What the working look still shows beside S11, in plain words: the cloth lies broad and limp now but is smooth, with few folds, where S11's is wrinkled; the jacket does not hang open off his shoulders; the skull is smooth.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 1 files new, 24 the same bytes (MEASURED). 25 files. The full set 83,052 triangles and 4,317,032 bytes, the smaller set 28,349 triangles and 1,740,844 bytes.

## Take 27 (Dec 6, 2026, 12:49 AM MT)

- branch `agent/walk-rooms-bake`, commit `c06b9108`; the same command as take 1.
- On the lead's note n3045 of Dec 5, 2026, for the gaps of the page's still of take 26 beside S11 (`the passage's walls and jambs fill near half of the frame from half a metre off, and mine are smooth as soap, where S11's are hewn, pitted stone`; `the cell's floor is of whole flat slabs where S11's is of broken flags`; `his cloth is closed over him, where S11's jacket hangs open`).
- Near stones (`near`, a new optional key in `of` of a row of `stone.faces`, read in `pipeline/blender/roots/build.py`): a stone that lies within `withinM` of the eye of a camera of the area in world/layout.json is cut in finer cells (`cell01`) and takes a hewn skin (`hewnM` 0.009) with pits (`pitM` 0.013; a pit darkens the look's blue mask). Always inward: no stone leaves its box and no way is narrower. On the passage's two walls and the two jambs within 1.1 m, on the landing and the cell's floor within 1.9 m. The first numbers (0.004 and 0.009) showed nothing in the working look. Still wrong beside S11: broad dents and a few pits on stones that still shade smooth, where S11's are rough over their whole face.
- The cell's floor (a new row `^Cell floor`): two in five of its flags lie cracked in two, off their middle, across their longer way (`crackShare01` 0.4, `crackAt01` [0.3, 0.7]).
- His jacket (`body.cage.halfDeg` 45 to 60, `from01` 0.34 to 0.24): it stands open wider and lower, the bones of his back show under the ribs; its turned-back fronts, pockets and skirts moved out with the opening's edge.
- The full tier grows from 83,052 to 108,262 triangles (MEASURED), nearly all of it in the near stones.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 10 files new, 15 the same bytes (MEASURED). 25 files. The full set 108,262 triangles and 5,289,060 bytes, the smaller set 30,133 triangles and 1,822,804 bytes.

## Take 28 (Dec 6, 2026, 2:01 AM MT)

- branch `agent/walk-rooms-bake`, commit `5fdb93e5`; the same command as take 1.
- On the lead's note n3045 of Dec 5, 2026, for gap 1 of the page's still of take 27 beside S11 (`the passage's walls and jambs are smooth plain brown faces, all of one tone: the hewn, pitted skin hardly shows in the page, where no two of S11's stones are of one tone and each is mottled, rough and pitted`).
- The maker's tone (`stone.tone`, a new optional key, read in `pipeline/blender/roots/build.py`, `block`): every laid stone carries one number a point beside the look's masks, the attribute `_TONE` of its file (src/world/surfaces.ts, `toneOf`; the look multiplies it onto its sheet, as for the alligator's hide by the lead's ruling of Dec 3, 2026, 4:52 PM MT). A stone's own tone lies between 0.7 and 1.3, by its place alone (no draw of the stone's own numbers is used, so no shape moves by it); over its faces it is mottled by 0.22 in patches of 0.3 m and by 0.14 in specks of 0.06 m. It evens out to 1: the look's colour stays the look's. A step of `walk_builder`'s own under n3045 point 2, named in its report; it is taken back by removing the key `tone`.
- The near stones (`near`): the page lights them flat, so a skin 0.009 m deep gave no shade of its own. Its hollows now darken the look's blue mask as the pits do (`hewnShut01` 0.45 at the deepest), the cells are finer (`cell01` 0.3 to 0.22), the swells a little broader (`hewnScaleM` 0.09), the pits nearer together and more (`pitScaleM` 0.07, `pitFrom01` 0.2). Always inward: no stone leaves its box and no way is narrower.
- The full tier grows from 108,262 to 128,162 triangles (MEASURED), all of it in the near stones. A grey working look shows the skin little changed; tone and mask are the page's still to show.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 20 files new, 5 the same bytes (MEASURED). 25 files. The full set 128,162 triangles and 6,254,552 bytes, the smaller set 31,247 triangles and 1,955,500 bytes.

## Take 29 (Dec 6, 2026, 2:42 AM MT)

- branch `agent/walk-rooms-bake`, commit `ac027b82`; the same command as take 1.
- On the lead's note n3045 of Dec 5, 2026, for gaps 1 and 2 of the page's still of take 28 beside S11 (`the passage's wall and jamb at the left fill near half of the frame as huge smooth bulging brown shapes`; `the cell's back wall is rows of pale rounded pillows with wide dark joints, where S11's blocks are flat-faced and tight in their joints`).
- A flat face shaded flat (`stone.faceNormals`, a new optional key, read in `pipeline/blender/roots/build.py`, `to_blender`): the corners of a laid stone take the way their largest faces look (the modelling program's weighted normals by face area, weight 50 of 100: a corner's faces weighed by their areas alone, so that the thin faces of a worn edge count little; a first try at 90 shaded the hewn skin of the near stones flat as well and was taken back in the working look), so that a face is not shaded as a swell from edge to edge; the worn edge alone turns. No point moves and no triangle is added by it.
- The cell's three walls (`faces`, the row `^Cell (back wall|wall,)`, a new `of`): joints 0.005 to 0.011 m (0.007 to 0.02), worn edges 0.004 to 0.009 m (0.005 to 0.014), set back 0.008 m at most (0.03), the faces' swell 0.008 m (0.018), chips 0.025 m deep at most on a fifth of the corners (0.06 m on three in ten; `chipM` is a new optional key of a kind of stone, read in `block`). A knocked-off corner reaches four times its depth along the stone, so on a stone 0.27 m high a chip of 0.06 m bent a third of the stone and read as a pillow's end.
- The passage's two walls and the jambs: the faces' swell 0.007 m (0.018), a chip 0.02 m deep at most. The one chipped corner in S11's view at the left read as a round soap corner 0.24 m long.
- By eye in grey working looks in the modelling program beside S11, unmarked: the back wall reads as flat blocks with thin joints; the passage's wall as flat hewn blocks with small nicks along their edges. Whether the page shows it so is the still's to say. The skeleton, the dressing and the floors are not changed.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 20 files new, 5 the same bytes (MEASURED). 25 files. The full set 128,290 triangles and 6,260,600 bytes, the smaller set 31,247 triangles and 1,955,492 bytes.

## Take 30 (Dec 6, 2026, 3:19 AM MT)

- branch `agent/walk-rooms-bake`, commit `ff4aa4fa`; the same command as take 1.
- On the lead's note n3045 of Dec 5, 2026, for gaps 1 and 2 of the page's still of take 29 beside S11 (`the passage's walls beside the eye are large smooth slabs with wide black joints and pale strips along their edges, no hewn skin to be read on them`; `the skeleton's jacket and trousers are a lumpy pale sack with thick soft limbs`).
- The passage's two walls and the jambs (`stone.faces`, their rows' `of`): S11's eye stands 0.477 m from the north wall (MEASURED from the layout), where a joint of 0.009 m between two worn edges of 0.008 m draws as a black band a thumb wide; joints and worn edges are now 0.002 to 0.005 m (`jointM`, `edgeM`). The hewn skin of the stones near the eye is deeper and its cells are finer than its own grain (`near`: `hewnM` 0.009 to 0.016, `hewnScaleM` 0.09 to 0.11, `pitM` 0.013 to 0.02, `pitScaleM` 0.07 to 0.08, `cell01` 0.22 to 0.15). No stone leaves its box; no draw of a stone's numbers is added or dropped, so the joints stand where they stood. The skin is cut into the seen faces alone now (the stone script's `block`): until this take it was cut into the joint faces too, which opened every joint by the skin's depth on either side and left a stone's rim standing as a thin lip. The landing's and the cell floor's stones near the eye carry the same skin under the same rule, so their files change too.
- The skeleton (`things.skeleton`): the jacket narrower across the shoulders and the chest (`body.rings`: half its width at the shoulders 0.19 to 0.162 on a trunk 0.36 m long), the sleeves and the trouser legs thinner (`sleeveM` 0.05 to 0.042, `trouserM` 0.058 to 0.05). Its joints stay where they were; nothing comes nearer to the walker's way.
- Seen in a grey working look in the modelling program before the hand-in: the walls beside the eye read as rough hewn stone; the jacket is narrower. What the page makes of it is in the still's own line.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 7 files new, 18 the same bytes (MEASURED). 25 files. The full set 172,610 triangles and 7,950,420 bytes, the smaller set 33,535 triangles and 2,055,180 bytes.

## Take 31 (Dec 6, 2026, 4:47 AM MT)

- branch `agent/walk-rooms-bake`, commit `ad20abb7`; the same command as take 1.
- On the lead's note n3045 of Dec 5, 2026, for the gaps of the page's still of take 30 beside S11, by eye (`the lantern and the cans are bright orange where S11's are dark brown iron`; `the hat is the bedroll's own pale tone`; `the bones are clean cream and the cloth one pale tone, where S11's are stained brown and grey`; `the fungi are thin tan plates`; `the webs are hard white lines`).
- The maker's tone (`_TONE`, one number a point, which the look multiplies into the surface's colour; helpers `toned` and `stained` in `pipeline/blender/sideroom/build.py`): the lantern 0.5, the `Rusted tin` can and the dressing's can 0.6, the hat's own points 0.55; the bones stained in clouds (`things.skeleton.boneStain`), the cloth likewise (`clothStain`).
- The fungi (`things.dressing.fungi`): thicker brackets that grow out of the wall from a root (`thick` 1.7, `rootM` 0.03, `from01` 0.18), their tops dark with pale rims and bands (`tone`). The webs: strands thinner (`strandM` 0.0025) and the sheet between them fainter (`thread01`).
- No solid moves; nothing is nearer to the walker's way than it was. The journal's ink was tried darker and taken back: its writing shows in the still of take 30.
- Seen in grey working looks alone, which show no tone: the page's still of this take is the first look at these tones. Still wrong by the still of take 30 and not touched here: the jacket is a lumpy sack, the near walls' stones are smooth with dark clouds.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 7 files new, 18 the same bytes (MEASURED). 25 files. The full set 172,610 triangles and 8,034,976 bytes, the smaller set 33,535 triangles and 2,073,096 bytes.

## Take 32 (Dec 6, 2026, 7:13 AM MT)

- branch `agent/walk-rooms-bake`, commit `e5a50f54`; the same command as take 1.
- On the lead's note n3045 of Dec 5, 2026, for gap 2 of the page's still of take 31 beside S11 (`the brackets on the walls are thick now but pale tan with a dark three-cornered notch in each rim, where S11's are dark brown above with pale rims; the lantern is browner but still orange, the two cans are still bright orange`) and of gap 1 (`the stain on the bones hardly shows`).
- The brackets (`things.dressing.fungi`): the underside waves with the top and the rim has a thickness of its own (`rimM` 0.006, a new optional key); the notch was the top's wave dipping under a flat underside. Their tops darker (`tone.top` 0.5 to 0.28, `rim` 1.25 to 0.8, `under` 1.15 to 0.9).
- The maker's tone: the lantern 0.5 to 0.38, the two cans 0.6 to 0.35; the bones' stain darker and over more of them (`things.skeleton.boneStain`: `base` 0.82 to 0.72, `dark` 0.5 to 0.4, `from01` 0.5 to 0.42).
- The hat (`things.dressing.hat`): the crown a fifth taller and its cloth paler than the bedroll's (`tone` 0.55 to 0.8); the journal's writing (`things.journal.writing`): thinner strokes, shorter words, closer lines. For gap 2 of the same still (`the hat is a low dark shape on the bedroll that reads as a stain`; `the journal's writing is thick dashes where S11's is fine handwriting`).
- The cell's three walls (`stone.faces[6].of.cell01` 0.5; 0.07 m cells at the film tier, the rough set keeps its own): the hewn skin, the masks and the maker's tone draw finer than a stone; more moss by the mask low on a wall's face and in its joints (`stone.masks.faceLow01` 0.55 to 0.8, `jointHigh01` 0.55 to 0.7). For the cell's back wall in the same still: flat pale grey stones where S11's are dark, stained and green with moss low down. No stone moves.
- No solid moves; nothing is nearer to the walker's way than it was. Each number is taken back by setting it to what it was.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 22 files new, 3 the same bytes (MEASURED). 25 files. The full set 184,940 triangles and 8,606,880 bytes, the smaller set 33,689 triangles and 2,091,272 bytes.

## Take 33 (Dec 6, 2026, 8:39 AM MT)

- branch `agent/walk-rooms-bake`, commit `ed8b9143`; the same command as take 1.
- On the lead's note n3045 of Dec 5, 2026, for gaps 1 and 3 of the page's still of take 32 beside S11 (`its skull a smooth pale egg with a wide row of teeth, high on a ball of a neck`; `no jacket to be told`; `the hat is a low pale disc on the bedroll`), and by toned working looks in the modelling program from S11's eye, whole and narrowed to the skull (rounds a to d).
- The skull (`things.skeleton.skull`): lower on its neck and leaning less forward (`upM` 0.14 to 0.105; `skullLean` 0.6 to 0.25 toward the face); the eyes' hollows rounder, larger and deeper (`eyeWide` 0.235 by 0.215 to 0.27 by 0.27, `eye01` 0.38 to 0.5), the nose's wider (`noseWide`, `nose01` 0.3 to 0.34); finer cuts (56 by 72 to 72 by 96); `dark01` 0.85, a new optional key: the maker's tone falls with the skin's openness point by point, so that the hollows are dark holes. To take it back: remove the key.
- The bones darker all over (`boneStain.base` 0.72 to 0.6), their stains about as dark as they were (`dark` 0.4 to 0.5 of the base).
- The cloth darker (`clothStain.base` 0.74 to 0.5, `dark` 0.5 to 0.55); the jacket's folds and the limbs' creases dark by the look's blue mask (`body.folds.dark01`, `folds.creases.dark01` 0.6, new optional keys).
- The bedroll a darker, stained cloth (`things.bedroll.stain`, a new optional key, the cloth's own rule of stains); the hat darker again (`tone` 0.8 to 0.5: at 0.8 it read as a pale disc).
- No solid moves; nothing is nearer to the walker's way than it was. Each number is taken back by setting it to what it was.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 4 files new, 21 the same bytes (MEASURED). 25 files. The full set 190,652 triangles and 8,814,440 bytes, the smaller set 33,689 triangles and 2,091,276 bytes.
- Of the 4, two are the skeleton's and the bedroll's (with the hat). The other two, `jamb-right-of-the-camera.glb` and `side-passage-wall-north.glb`, differ from take 32's files in two numbers each of the exporter's tangents, by 0.0001 and 0.0002 (MEASURED by reading both files' buffers; every place, normal, mask, tone and index is the same): the modelling program's export, not the recipe. No stone moves.

## Take 34 (Dec 6, 2026, 9:54 AM MT)

- branch `agent/walk-rooms-bake`, commit `5a452b04`; the same command as take 1.
- On the lead's note n3045 of Dec 5, 2026, for gap 1 of the page's still of take 33 beside S11 (`his limbs are thin lumpy tubes of a grey-green mottled cloth that reads as moss or felt, his shins bare sticks with a ball at each end and no feet, one small white hand`), gap 2 (`the hat is a dark ring on the dark bedroll, hardly found`) and gap 3 (`a few hard lines for webs where S11's are soft dusty sheets over him and the wall`), and by toned working looks in the modelling program from S11's eye and narrowed to him, beside S11, unmarked.
- His skull (`things.skeleton.skull`), for the same gap (`it is a smooth cream egg where S11's is brown and worn with cheekbones and a jaw`): the cheekbones stand further out, the cheeks under them and the temples fall further in, the brow stands a little (`cheek01`, `hollow01`, `temple01`, `brow01`), and its tone is lower than the other bones' (`tone01` 0.8, a new optional key, default 1).
- His feet (`things.skeleton.foot`, new code): at the end of each shin a heel and five toes of two bones each with knuckles, spread and curled down, S11's long feet of bones. His hands larger with longer finger bones (`hand.palmM`, `bonesM`, `M`, `knobM`, `spreadDeg`); his bones thicker (`boneM` 0.016, `thinBoneM` 0.0105).
- His cloth: fuller sleeves and trouser legs (`sleeveM` 0.052, `trouserM` 0.062); `clothStain`: wide dark stains on the cloth by the maker's tone, so that the look's fine mottle reads less as moss; the jacket's lapels roll further out, its collar stands higher, its pocket flaps stand prouder (`body.front`). The cloth's colour is the look's (ask 7).
- The hat (`things.dressing.hat`): its cloth carries no darkening of the maker's (`tone` 1), where the bedroll's stands at 0.55 and under. The webs (`things.dressing.webs`, all three): `fine`, a new optional key: 36 more rings of threads 0.0012 m wide between the net's own, at unlike shares of each spoke, a few spans torn; thinner than a point of the picture at the judged eye's distance, they draw together as a haze. No sheet is laid (take 10: the look draws a whole sheet of this surface as a closed veil).
- The passage's walls and the jambs (`stone.faces`, three rows), for gap 3 (`smooth faceted jambs with thick black gaps`): the hollows of the hewn, pitted skin darker by the look's blue mask (`pitShut01` 0.5 to 0.75, `hewnShut01` 0.45 to 0.6); the fine mottle of a stone's tone stronger (`stone.tone.fine` 0.14 to 0.2). No point moves. The tone is one key for all the room's laid stones, so every file of laid stone is new by its tones alone.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 22 files new, 3 the same bytes (MEASURED). 25 files. The full set 200,392 triangles and 9,961,460 bytes, the smaller set 33,989 triangles and 2,116,000 bytes.

## Take 35 (Dec 6, 2026, 10:22 AM MT)

- branch `agent/walk-rooms-bake`, commit `ee25b6d5`; the same command as take 1.
- On the lead's note n3045 of Dec 5, 2026, for gap 1 of the page's still of take 34 beside S11 as it stands above (`his chest is a square window of even pale ribs`, `his skull and bones are smooth and pale cream`), and by toned working looks in the modelling program from S11's eye and narrowed to him, beside S11, unmarked.
- His jacket (`things.skeleton.body`): `cage.waist01` 0.4, a new optional key: the jacket's opening at the waist is that share of its width at the collar, so that its two edges run together downward in a V; `sides` 24 to 48, so that the edge runs in fine steps. In the working look the edges are still ragged steps, no straight lapel.
- His bones darker by the maker's tone (`boneStain.base` 0.6 to 0.48; the skull's `tone01` 0.8 to 0.85 of that), toward S11's brown bones. The bones' colour is the look's; the maker's tone only darkens it.
- All else is as in take 34. No solid moves; nothing stands nearer than 0.3 m to the walker's way.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 2 files new, 23 the same bytes (MEASURED). 25 files. The full set 202,184 triangles and 10,026,452 bytes, the smaller set 33,989 triangles and 2,116,000 bytes.
- Of the 2, one is the skeleton's. The other, `jamb-right-of-the-camera.glb`, differs from take 34's file in one number of the exporter's tangents, by 0.0001 (MEASURED by reading both files' buffers; every point, normal, mask, tone and face is the same, and so is the file's length): the modelling program's export, as in take 33. No stone moves.

## Take 36 (Dec 6, 2026, 10:47 AM MT)

- branch `agent/walk-rooms-bake`, commit `44e32729`; the same command as take 1.
- On the lead's note n3045 of Dec 5, 2026, for gap 2 of the page's still of take 34 beside S11 as it stands above (`the passage's walls and jambs are large smooth faces with dark gaps, their hewn skin hardly seen`, where S11's stones are `rough, pitted and mossed, each of its own tone`), and by a toned working look in the modelling program from S11's eye.
- The passage's two walls and the jambs (`stone.faces`, three rows): `of.near.tone01` 0.55, a new optional key read by the shared stone script: the hollows of the hewn, pitted skin are darker by the maker's tone too, by up to that share at the deepest. No point moves. In the working look the change is slight: broad darker dents on the jambs.
- A stone's own tone runs wider (`stone.tone.block` 0.7 to 1.3 before, 0.6 to 1.45 now), which makes every laid-stone file of the room new.
- The skeleton and the dressing are as in take 35. No solid moves; nothing stands nearer than 0.3 m to the walker's way.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 20 files new, 5 the same bytes (MEASURED). 25 files. The full set 202,184 triangles and 10,026,452 bytes, the smaller set 33,989 triangles and 2,116,000 bytes.

## Take 37 (Dec 6, 2026, 11:50 AM MT)

- branch `agent/walk-rooms-bake`, commit `8076add4`; the same command as take 1.
- On the lead's note n3045 of Dec 5, 2026, for the three gaps of the page's still of take 35 beside S11 as they stand above, and by toned working looks in the modelling program from S11's eye, whole, narrowed to the skeleton and narrowed to his chest, beside the same cut of S11, unmarked. No still of the page was drawn of take 36; the next still is of this take.
- The skeleton's jacket, for gap 1 (`its two edges are ragged steps, no lapel, collar or pocket is to be read`): `body.cage.straight`, a new optional key read by the bake's code: on every ring the same column of points lies on the opening's edge, so that its two edges are straight lines from collar to waist; the dark inside follows the same V; the opening a little wider (`cage.halfDeg` 60 to 66, `waist01` 0.4 to 0.45). `body.front.lapel.alongEdge`, new: each turned-back front runs along that edge, broad at the collar, to a point at its foot (`toDeg` 76 to 86, `rollM` 0.045 to 0.022, `proudM` 0.03 to 0.014: in the first working look it stood off the chest like a fin). `body.front.fine`, new: a sewn piece is cut as finely as the body under it; with fewer cuts its edge ran in a zigzag. The breast pocket and its flap nearer the front (70 to 94 degrees of the round, 78 to 100 before) and flatter.
- His cloth, for `his cloth is stuffed tubes of a mottled olive that reads as moss or felt`, where S11's `hangs in creases`: the creases round his sleeves and trouser legs fewer and darker at their bottom (`folds.creases.pitchM` 0.035 and 0.06 to 0.05 and 0.085, `M` 0.012 to 0.015, `dark01` 0.6 to 0.7, `sharp` 6 to 3); the jacket's folds longer and softer (`body.folds.longM` 0.1 to 0.14, `shortM` 0.06 to 0.09, `M` 0.014 to 0.012, `dark01` 0.6 to 0.9); the sleeves thinner (`sleeveM` 0.052 to 0.045). In the working look the opening is a clean V with a facing band along each edge; the sleeves and trouser legs are still doughy tubes beside S11's hanging cloth, and no button is built. The mottle is the look's (ask 7).
- The cell's back wall and the wall he sits against, for gap 2 (`the back wall flat pale grey stones under a hard white ray`, where S11's stones are `rough, pitted and mossed, each of its own tone`): a row of their own in `stone.faces` with `of.near`: a hewn, pitted skin cut inward into the seen faces on cells of 0.028 m in the full set, its hollows dark by the look's blue mask and by the maker's tone (`tone01` 0.65); the stones' edges rounder and their joints wider (`edgeM` 0.01 to 0.022, `jointM` 0.008 to 0.016); every stone stays inside its own box. The first working look, on coarser cells, showed no skin at all. In the working look the two walls read as worn, mottled stones now; no moss is seen on them (the look's moss is near black, ask 7).
- The webs, for gap 3 (`hard white lines on the left wall, where S11's are soft dusty sheets`): the web on the left wall 1.3 m from the judged eye has threads 0.0012 m wide and 60 rings of fine ones 0.0006 m wide; the two by the skeleton 0.0018 m (0.0025 before).
- No solid moves; nothing stands nearer than 0.3 m to the walker's way.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 5 files new, 20 the same bytes (MEASURED). Of the 5, three are changed (the skeleton and the two cell walls); `jamb-right-of-the-camera.glb` and `side-passage-wall-north.glb` differ from take 36's in the exporter's tangents alone, 1 and 5 numbers by 0.0002 at most (MEASURED by reading both files' numbers); no point of them moves. 25 files. The full set 239,156 triangles and 11,764,360 bytes, the smaller set 36,671 triangles and 2,245,620 bytes.

## Take 38 (Dec 6, 2026, 1:32 PM MT)

- branch `agent/walk-rooms-bake`, commit `a71a4a01`; the same command as take 1.
- On the lead's note n3047 of Dec 6, 2026 (his own look at the page's still of take 37 beside S11), lines 1 to 3, worst first, and by toned working looks in the modelling program from S11's eye, whole, narrowed to the skeleton, to his skull and to his legs, beside the same cut of S11, unmarked.
- Line 1, `Skeleton, the cloth: sleeves and legs are stuffed felt tubes. S11's cloth hangs empty over the bones, with folds, a collar, pockets, torn hems.` New optional keys read by the bake's code: `folds.limp.drape01`, `pinch01`, `flatAll01`, `clearM` (the cloth lies on the bone and hangs under it; it is flatter than wide, an upright part too; its upper and under side keep clear of the bone and of a joint's knob) and `folds.creases.ridges` (the cloth is drawn in nearly everywhere and stands at its girth only along narrow ridges with sharp tops that wind round the limb; a ridge is cut along the cloth's own outward line at its whole depth). `creases.M` 0.024, `pitchM` 0.055 and 0.1, `sharp` 2, `stepM` 0.005, `sides` 40; `limp.flat01` 0.7. `body.front.seam01` 0.7, new: a dark rim round each sewn piece (collar, facings, pockets). In the working look the sleeves and legs are crumpled cloth; the jacket's body is still a smooth shell, and its collar and pockets are still hard to read at the judged eye's distance.
- Line 2, `Skeleton, the bones: the ribs are a flat ladder, the skull smooth as a toy. S11's cage is round and deep; its skull has deep sockets, a nose hole, single teeth, stains.` The ribs slope down from the breastbone (`body.cage.ribs.droopM` 0.07) on a deeper chest (`body.rings`). The skull: two eye hollows with a bridge of bone between them (`eyeAt`, `eyeWide` 0.24 by 0.25; before, the two ran into one dark band), harder walled (`sharp` 4), a stronger brow (`brow01` 0.09), the cheek hollows and temples deeper; `skull.rough` (new: the bone rises and falls a little all over) and `skull.sutures` (new: seams over the brain case; not to be seen from the judged eye in the working look); `boneStain` darker with harder edges; `turnDeg` 50 to 64, so that both hollows face the judged eye, as S11's do.
- Line 3, `Skeleton, the hat and the wall: the hat is a flat disc, the wall blocks smooth pillows. S11's hat has a crown and a curled brim; its wall is hewn, mossed, with shelf fungus and web veils.` The hat: a taller crown on a profile of 13 points, pinched and creased, a band round its foot (`hat.band`, new), a curled and waved brim, darker (`tone` 0.42). The cell's back wall and the wall he sits against (`stone.faces[6]`): sharper edges (`of.edgeM` 0.005 to 0.012), a deeper hewn skin (`near.hewnM` 0.03). The webs' rings finer (100 to a web). Passed over, not mine: `mossed`: the look's moss colour is near black (ask 7), so moss by the mask would draw as a dark stain.
- To take any of it back: remove the new key; the code then draws as take 37 did.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 5 files new, 20 the same bytes (MEASURED). Of the 5, `side-passage-wall-north.glb` differs from take 37's only in its tangents, by 0.0001 at most (MEASURED, point by point); `bedroll.glb` holds the hat. 25 files. The full set 290,652 triangles and 14,917,608 bytes, the smaller set 37,229 triangles and 2,271,772 bytes.

## Take 39 (Dec 6, 2026, 3:12 PM MT)

- branch `agent/walk-rooms-bake`, commit `77d4678e`; the same command as take 1.
- On the lead's note n3047 of Dec 6, 2026, lines 1 and 2, after take 38's still beside S11, and by toned working looks in the modelling program from S11's eye, whole, narrowed to the skeleton, to his trunk, to his skull and to his legs, beside the same cut of S11, unmarked (rounds a to h).
- The trunk. In take 38's still he read as a doll: his trunk was 1.8 skulls long where S11's is near 2.7. `joints.chest` [-0.035, 0.555, 0.2] (take 38: [-0.03, 0.47, 0.2]), `joints.skull` [-0.035, 0.64, 0.225] (take 38: [-0.03, 0.555, 0.22]), `joints.shoulderL` [-0.14, 0.51, 0.32] (take 38: [-0.13, 0.43, 0.31]), `joints.shoulderR` [0.11, 0.52, 0.06] (take 38: [0.1, 0.44, 0.07]), `joints.elbowR` [0.28, 0.22, 0.12] (take 38: [0.27, 0.19, 0.12]).
- Line 2, `the ribs are a flat ladder`, `S11's cage is round and deep`. New optional keys read by the bake's code: `body.cage.barrel` (the cage is a barrel of its own: widest a third of the way up its ribs, drawn in to `top01` 0.5 of its width at the uppermost rib, its front `proudM` 0.03 before the jacket's round where it is widest) and `body.cage.collarBones` (a thin bone from the breastbone's top to each shoulder). `body.cage`: `halfDeg` 38 (take 38: 66), `waist01` 0.4 (0.45), `halfWideM` 0.118 (0.135), `to01` 1.07 (0.99; the opening runs up to the neck), `ribs.M` 0.0058 (0.005), `ribs.backDeg` 105 (95).
- Line 1, `S11's cloth hangs empty over the bones, with folds, a collar, pockets, torn hems`. The jacket's body broader than the cage, so that its fronts lie broad beside the ribs: `body.rings` [[-0.06, 0.1, 0.07], [0.08, 0.135, 0.084], [0.32, 0.15, 0.084], [0.5, 0.16, 0.086], [0.72, 0.19, 0.1], [0.87, 0.215, 0.115], [0.95, 0.2, 0.105], [1.01, 0.14, 0.075], [1.06, 0.085, 0.052], [1.1, 0.055, 0.045]] (take 38: [[-0.06, 0.085, 0.07], [0.08, 0.11, 0.082], [0.32, 0.112, 0.082], [0.5, 0.115, 0.085], [0.72, 0.14, 0.102], [0.9, 0.162, 0.104], [1.0, 0.156, 0.088], [1.09, 0.065, 0.048]]). `body.front.collar.flat`, new: the collar is a flat band turned down over the shoulders with a point at each front, in the place of the roll round the neck; `collar.M` 0.009 (0.018). `body.front.lapel`: `toDeg` 78 (86), `proudM` 0.008 (0.014), `rollM` 0.008 (0.022). `body.front.pockets`: four flat patches clear of the turned-back fronts, a breast pocket with its flap and a lower pocket with its flap on each front: shares 0.5 to 0.7, 0.66 to 0.745, 0.08 to 0.26, 0.23 to 0.3 of the trunk's line; 44 to 66, 43 to 67, 40 to 66, 39 to 67 degrees round; `proudM` 0.004, 0.006, 0.004, 0.006 (take 38 had three: 0.52 to 0.72 at 70 to 94 degrees, 0.012; 0.69 to 0.76 at 69 to 95 degrees, 0.02; 0.1 to 0.3 at 76 to 102 degrees, 0.012; at 0.01 m the flap read as a round bar across his breast in the working look). `body.front.skirt`: `fromDeg` 24, `toDeg` 100 (45, 118). `body.folds`: `dark01` 0.55 (0.9), `slant` 2.6 (1.6).
- Line 1, `sleeves and legs are stuffed felt tubes`. `folds.creases`: `M` 0.025 (take 38: 0.024), `pitchM` 0.07 and 0.13 (0.055 and 0.1), `winds` 1 and -2 (2 and -3), `sharp` 1.4 (2.0), `share` 0.8 and 0.45 (0.8 and 0.7), `bunch` 1.0 (0.6), `bunchM` 0.08 (0.06): fewer, longer, rounder folds, since take 38's many narrow ridges read as lumps with a spiky outline in the page's still. `folds.limp.overKnobM` 0.004, new: the cloth keeps that far clear of a joint's knob and of the bone under it.
- Still wrong in the working look, by my eye beside S11: the jacket's fronts are stiff boards beside the ribs where S11's hang in soft folds; the collar bones are one straight bar; his skull is clean where S11's is stained; the hat's crown is a smooth dome.
- To take any of it back: set the key as take 38 had it, or remove the new key; the code then draws as take 38 did.
- He leaves his box within `units.sideroom.build.leavesM` (the room's own test measures it from the made file). No thing is added to `world/layout.json`, no solid moves, no way is made narrower.
- 4 files new, 21 the same bytes (MEASURED). Of the four, only the skeleton's file is new by a change of shape. `cell-back-wall.glb`, `jamb-right-of-the-camera.glb` and `side-passage-wall-north.glb` have the same triangles and the same size as take 38's and other bytes: three bakes of this one commit gave other bytes for three or four of the stone files each time (MEASURED; cause UNKNOWN, not yet looked for). 25 files. The full set 294,648 triangles and 15,086,064 bytes, the smaller set 37,431 triangles and 2,284,328 bytes.
