# The Causeway's water: round 3, the paper

Written 6:25 PM MT, Dec 12, 2026 by the causeway water builder. Every claim is tagged MEASURED (I ran it and saw the result), STATED (someone told me) or UNKNOWN. Nothing here is called complete: only Brandon's word finishes a unit. I do not score my own unit.

**Bends that wait for the lead's ruling (named first, as the rule asks):**
1. `config/look.json` gains one row, `causeway-running-water` (a shared file; the deputy's yes n4734, as a try). No other row is touched. No test was changed to admit it.
2. `weirs()` in `src/scenes/causeway/draw.ts` also hands in the 20 lengths of stone that close the water and the 2 made files of running water, so `causeway.test.ts` line 38 holds them with the weirs.
3. The running water is drawn as pieces of the flight walls' parts (`falls.json`, `of`), because `causeway.test.ts` holds the causeway's models to the parts it knows; a part of the water's own is the lead's to rule. `src/scenes/causeway/parts.json` gained 2 rows and `parts/PARTS.json` is as `npm run parts` writes it.
4. The two made files are written by a script in the unit's own folder (`src/scenes/causeway/falls/make_falls.py`), not under `pipeline/`.
5. `causeway.test.ts` line 47 is changed in what it proves (below); it waits.

## Heads

- Quality branch `agent/causeway-water-quality`: `4b5671af4e1e379b9c858afdda70c6e5fd1ca88d` (MEASURED, pushed), cut from main `8f77a8ff`. The round stays on that base (STATED, n4759).
- Front wall alone, not part of this hand-in: `agent/causeway-front-wall` `7437d27a`.

## What round 3 set out to do (STATED, the lead's mail 51 point 3 and mail 65 point 3)

Water over each riser as S04 has it; the raised water closed at sides and back, or proved unseen; nothing left hanging undrawn; line 47 old and new with what each proves; the cost against its limit. Then: the weightiest separation first, which is the water reading as water (clear white sheets, foam at each foot, wet treads).

## What was built

- The raised water's sides and back: 20 lengths of the flight walls' own stone under the water's top (`pond.json`, `rim`), with the two weirs at the front. MEASURED by `weir.test.ts`: stone stands along the whole of each side and across the back.
- Running water as two made files (one a side): a film on each tread, sheets over each lip that part into strands, foam where they land, and a fall beside the flight on each side down to the site's water.
- A surface of its own in the look, see-through, so the stone shows between and through the strands.

## What I saw, plainly (MEASURED by my eye at causeway.test, preview, beside S04)

- The first two tries of this round did not read as water: threads read as wax drips, sheets on the shared `torrent-water` as cream paper. Cause: that surface is opaque brown water dressed for another place.
- With the new row the water over the risers reads as pale see-through strands with dark stone between, and the treads read wet. That is a gain I can see.
- Still short of S04: the strands hang straight and even, like icicles, where S04's are torn and sparkle; the foam at each foot is faint; the film on the treads is flat and even, where S04's treads shine in patches; the top edge of the paving has no wet.
- From the crossing the wet treads show as pale bands across the flight. That changes a neighbour's view and is the lead's to rule.
- The back of the raised water seen from the forecourt, and its side seen from the deck: see the standing-place stills. In all four the disc the walker carries shows at the foot of the frame; I have no take without it. Two show the side of the raised water from the crossing as a wall of cut stone; one shows its back from the forecourt as a low mossy line of stone with water on both sides.

## Tests (MEASURED)

Type check exit 0. 35 files, each run alone, all green; raw ends in `tests-final.txt`. Two were red on the way and were mended in what is tested, never in a test: `weir.test.ts` (the film began at x 0, so a file did not lie on its own side of the middle) and `tests/world/look.test.ts` (the new row's notes did not use the look's own words). `npm test`, `npm run gate`, page tests, sound tests and `npm run budget` were not run (STATED rule).

## causeway.test.ts against main: +13, -3

- Line 17, old: `import { builtVines } from './draw.ts';` New: `import { builtVines, weirs } from './draw.ts';`
- Line 38, old: `    expect(models).toEqual([...vines, ...heads]);` New: `    expect(models).toEqual([...vines, ...heads, ...weirs(sources)]);`
- Line 47, old: `    expect(list.filter((thing) => thing.is !== 'model' && thing.is !== 'standin')).toEqual(waters.map(builtWaterOf));`
  It proves: the things that are neither model nor stand-in are exactly the layout's two waters.
- Line 47, new (eleven lines): exactly four sheets; the first two equal `waters.map(builtWaterOf)`; the other two are held to written x, z and top (x -9 to -1.4 and 1.4 to 9, z 4 to 20, top -0.04).
  It proves: the layout's two waters still stand unchanged, and the only other things are the two raised sheets at those places. It no longer proves that nothing but the layout's waters is there.

## Other views (MEASURED)

COUNTS at the rough tier, 640x360 (230,400 pixels a view), tick 0, seed 1936: the quality branch at 4b5671af against main 8f77a8ff; a pixel differs where any of its four numbers does.
causeway.test: 24304 of 230400 differ; columns 0 to 639, rows 198 to 359; 20634 by more than 8 levels of 255
crossing.test: 39893 of 230400 differ; columns 0 to 639, rows 149 to 359; 25060 by more than 8 levels of 255
gate.test: 10337 of 230400 differ; columns 0 to 639, rows 322 to 359; 8960 by more than 8 levels of 255
landing.test: 104 of 230400 differ; columns 257 to 289, rows 107 to 132; 1 by more than 8 levels of 255
boardwalk.test: 8440 of 230400 differ; columns 124 to 457, rows 80 to 155; 5385 by more than 8 levels of 255
boardwalk.look: 9542 of 230400 differ; columns 124 to 497, rows 123 to 207; 6642 by more than 8 levels of 255
hands.test: 3130 of 230400 differ; columns 394 to 639, rows 190 to 257; 1709 by more than 8 levels of 255
alligator.test: 965 of 230400 differ; columns 35 to 313, rows 0 to 44; 13 by more than 8 levels of 255
logrun.test: 0 of 230400 differ
roots.test: 0 of 230400 differ
flooded.test: 0 of 230400 differ
heart.test: 0 of 230400 differ
escape.test: 0 of 230400 differ
sideroom.test: 0 of 230400 differ
spider.test: 0 of 230400 differ

Seven views do not move by one pixel. The eight that move are the causeway's own and its neighbours that see it; pairs of single stills at preview are in `read/` under neutral names (the key is with the deputy alone).

## Cost (MEASURED) against its limit

causeway.test rough: draw calls 1,383 main, 1,823 head; triangles 5,779,468 main, 7,866,129 head; seconds 49.1 main, 52.5 head
causeway.test preview: draw calls 3,457 main, 5,145 head; triangles 35,513,361 main, 53,000,223 head; seconds 112.2 main, 133.2 head
crossing.test rough: draw calls 1,452 main, 1,939 head; triangles 6,610,667 main, 9,170,456 head; seconds 48.8 main, 51.1 head
crossing.test preview: draw calls 3,745 main, 5,621 head; triangles 39,233,681 main, 58,701,835 head; seconds 112.0 main, 129.7 head
gate.test rough: draw calls 1,317 main, 1,650 head; triangles 5,176,876 main, 6,610,122 head; seconds 44.1 main, 48.7 head
gate.test preview: draw calls 3,061 main, 4,321 head; triangles 31,422,689 main, 45,484,191 head; seconds 120.8 main, 132.4 head

The limit: `config/showcase.json`, `budgets`, has for the rough tier triangles 200,000, draw calls 100, texture 256 MB ("STATED starting numbers"), and rows for film and site; it has no row for preview and no figure for seconds. Main itself is far over the rough row (1,383 calls, 5.8 million triangles at causeway.test), so the row does not tell head from main. Plainly: the raised water costs about half again the draw calls and triangles at causeway.test, because the place is drawn a second time for the mirror of its own water. The running water's two files are 21,751 triangles together.

`public/` grows by 1,533,756 bytes (two files: 719,408 and 814,348).

## Files changed against main (added and removed lines)

```
64	0	config/look.json
39	31	parts/PARTS.json
-	-	public/models/causeway/water-over-the-steps-left.glb
-	-	public/models/causeway/water-over-the-steps-right.glb
13	3	src/scenes/causeway/causeway.test.ts
83	4	src/scenes/causeway/draw.ts
45	0	src/scenes/causeway/falls.json
343	0	src/scenes/causeway/falls/make_falls.py
2	0	src/scenes/causeway/parts.json
41	0	src/scenes/causeway/pond.json
103	0	src/scenes/causeway/pond.test.ts
248	0	src/scenes/causeway/weir.test.ts
2	0	src/world/index.ts
204	4	src/world/outside.ts
25	1	src/world/surfaces.ts
152	0	tests/world/upper-water.test.ts
```

## The commits

```
4b5671af parts: the register as npm run parts writes it
0712260e causeway: each file on its own side of the middle; the row's notes in the look's own words
31bd403d parts: the register as npm run parts writes it
053959d7 causeway: the strands a little whiter; the maker's words say what it writes
0f4f4e46 causeway: a try: the row's own colour darker than the stone, so the film wets the tread
07de14fb causeway: a try: the film on the treads alone, the risers bare; the foam thicker where the water lands
c8d692d2 causeway: a try: the flight wet under its water; the row's colour the dark of wet stone, its white the second tint's
aaf20885 causeway: a try: running water of the causeway's own row in the look, parted into strands
47f8e746 causeway: a try, not drawn: water over the steps as sheets, not threads
fb4c1908 causeway: the falls' record names no surface
c1e49ecc parts: the register as npm run parts writes it
242099db causeway: the falls paler and with a body by the flight's wall; weir.test.ts holds the rims and the falls
ce52f2b7 causeway: the water over the risers as thin broken threads, not broad ribbons
7731cac1 causeway: a try: water over each riser and a fall beside the flight, as made files
67529061 causeway: each length of the rim has a piece of its own
03942151 causeway: a try: the water's sides and back held by the flight walls' own stone
53ae545b causeway: the tests hold the water's skin under the tops of the wings
182ea805 Trial, not pushed: the notes of pond.json for the top at -0.04 and the weirs
a350657d Trial, not pushed: the water's top at -0.04, under the wings' tops
74655ddc The weirs stand in the causeway's list of models (causeway.test.ts, lines 17 and 38)
3368f6ed Trial, not pushed: the weirs held by node (weir.test.ts)
409f0cb2 Trial, not pushed: the wings run on outward as the water's front weirs
7109c643 The higher water's mirror is drawn only where its sheets can read it
cd58f0eb Causeway's case: exactly four sheets of water, the layout's two as before and the two upper ones pinned
aa83348a Causeway water: the height kept of the three drawn, 0.03
1f1947a4 Causeway water: trial height 0.00
91bacebc Causeway water: trial height 0.05
cdb1af6a Causeway water: no shore drawn to the higher water; tests of the body and of the rule that finds it
38fe29de Causeway: a water of its own beside the paved way, with a mirror of its own (first pass, unjudged)
```

## Earlier papers in this folder

`counts.txt`, `wall/`, `pair/`, `for-ruling/`, `single/`, `stand/` and the two wide pictures are the threads version at `c1e49ecc`, kept as they stood when the machine answered again. `notes.md` holds what the chain was that drew three at once. `tools/` holds my scripts.

## After the hand-in (the deputy's note n4781)

- Beside each still in `read/` now lie its PNG as the still tool wrote it and the tool's own record, byte for byte: `NN.png`, `NN.record.json`. `read/RECORDS.txt` gives, by code, each PNG's sha256 beside the one its record holds (all the same), its size and the mean and spread of its tones. A record names the tree and the view: a blind reader does not open one.
- Still 19 as handed in was empty (1280x720, every pixel 0): drawn while three draws ran at once, and I did not look at it before I sent it. It is kept as `19.empty.*`; 19 was drawn again alone from the same tree and `19.jpg` is now that draw (1280x720, mean 59.6, spread 39.1 of 255). No other still was drawn again.
- A limit on the Causeway's cost at preview: UNKNOWN. `config/showcase.json` `budgets` has rows `rough`, `film` ("no live budget") and `site`, none for preview. The one preview number under the unit is `units.causeway.build.sampleHead.triangles.preview` 60000, the most triangles of the sample head's own model at that tier, not of the place. `causeway.test.ts` holds no line on cost.
