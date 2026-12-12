# Report 117: can the leaves' row alone break the carpet into single leaves? In words (note n4466, point 2)

Written Dec 12, 2026, 5:14 AM MT (clock read at the writing), by hero_second_builder. Read on main `71d40e9cc`. Nothing built, nothing drawn, nothing changed. Nothing here is marked built, complete or passed.

## The answer

**No. The row alone cannot make single leaves; by colour alone it can only mottle the carpet. Single leaves need the laying, or one mark a leaf from the laying's side.**

## What the row holds (the row `heart-leaf-litter` of `config/look.json`)

1. **Its one share of its own: `colour` against `darkColour`.** STATED from the shader (`src/world/surfaces.ts`, lines 851 to 865): the two are mixed by a noise laid by the world's place at the row's grain (`grainM` 0.08 by 0.05 m) with furrows (`furrow01` 0.5). The grain is about half a leaf (MEASURED before: a piece's median 0.11 m across). The mix is even, with no cut in it, and it does not know one leaf from its neighbour: it runs across the pieces as they lie.
   - By colour alone (`darkColour` to the stone's own tone, `colour` to S12's orange): each joined patch would turn into flecks about half a leaf across, orange into stone colour, over the same 37.6 percent of the lowest third. A mottled carpet, no leaf's outline. Not drawn: STATED.
   - To thin the bright share to S12's (about 2.4 percent against 37.6) the mix would need a cut, which the row has no number for. `grainM` and `furrow01` are not colour.
2. **`clear01`**: one share for the whole row (`clearOpacity`); it thins every leaf alike. Not colour, and no mask.
3. **`secondTint`**, a colour of the row: it colours only the points a made file marks with `_TINT` (one float a point; agreed for the creatures' files, `TINT_ATTRIBUTE`). MEASURED: the litter's two meshes (in `chamber-paving.glb` and `stepping-slabs-in-front-of-the-altar.glb`) carry POSITION, NORMAL, TANGENT, TEXCOORD_0 and COLOR_0 and no `_TINT`; COLOR_0 is one value (0 0 1 1) on all 33,536 points of the first, so no leaf differs from another by any number the row could read.
   - UNKNOWN: whether a room's stone file's `_TINT` is read as a creature's is. Not proved by me.

## So, two ways, and what each would cost

- **A. The laying alone** (not mine): fewer pieces, apart. About one in fifteen of what lies in that view, by the two shares above.
- **B. One mark a leaf from the laying's side, colour from mine.** The laying's owner writes `_TINT` 1 on about one leaf in fifteen in the two made files (one float a point, some 34,000 points in the larger). My row then gives: `colour` and `darkColour` near the floor's tone for the many, `secondTint` toward S12's orange for the marked. Colour only on my side: three triples, no glow, no light term, no light, sky or air value. Single leaves with a leaf's own outline.
  - My cost for B: nine numbers in my row; my row's own case by addition; one draw of `heart.test` at preview and its pair (the earlier draws of that view wrote under 5 MB each beside the one dist); no code, if the mark is read (the UNKNOWN above; else a line of the look's, not mine).
- **By colour alone, with neither**: the mottle of point 1. I do not propose it: by my reading it would not read as leaves.

## The puddle before the altar (point 3), one line

It waits on the heart's light, which is the lead's: the deputy's note n4343 says "The pool waits with the light", after my count of n4336 (report 106): the sheet lies in the lowest 56 rows of the view and cannot read lighter than its stone by place, outline, edge or depth; and the layout's box sets it some 30 rows lower than S12 shows it. So nothing is built. The rim stands on `agent/hero-heart-puddle` `70609f3cc` (mail159), waiting on the lead's word too.

## A slip of mine

I printed five rows of `config/look.json` (their numbers; the notes cut to their lengths) to find the row's fields: more than the step needed.
