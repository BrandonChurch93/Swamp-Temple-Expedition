# The escape: recipes of what is made by script

The scripts themselves import `bpy` and live only on the bake branch (`agent/scenes-far-bake`), which is never merged into `main`. This file says how each made file of the escape comes to be.

## A later merge of `agent/scenes-far-s13` into `main` (written Dec 7, 2026, 10:25 AM MT)

- STATED, the deputy's note n3069 of Dec 7, 2026, 10:16 AM MT (the lead's own word of 10:13 AM MT): a later merge of `agent/scenes-far-s13` into `main` needs the undoing commit `2c8d19ea` (whole: `2c8d19ea25d8d325e53e34659da2fca4d9363a2a`) reverted first, or the stone and the lips will not arrive. That commit put the torrents on my branch `agent/scenes-far` back as `main` has them, and it lies behind the head `078812a1` that the tools' batch takes.
- What the stone and the lips are: the torrents' lips at the heights of S13 (takes 17 and 18 and the takes after them) and the great stone before the far arch with blocks in the air. They live on `agent/scenes-far-s13` alone and reach `main` only by the lead's addendum. The pairs of takes 17 and 18 are trials; they are never the main line's state.
- MEASURED by me at that time with `git merge-tree` (a trial merge, written to no branch): `2c8d19ea` lies behind `agent/scenes-far-s13` as well, and that branch's own merge `ec60ab60` took back by hand what `2c8d19ea` undid. A trial merge of `agent/scenes-far-s13` into `agent/scenes-far` (which holds `078812a1` and `main`) gave the tree of `agent/scenes-far-s13` whole, the torrents' files with it. This measurement reads against the sentence above; both stand here and in my report, and the lead rules.
- For whoever makes that merge: check after it that `public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb` has the bytes it has on `agent/scenes-far-s13`. If `2c8d19ea` is reverted on `main` first, both sides will have changed the same files and git stops on them: take the files of `agent/scenes-far-s13`.

## The stone of the escape (take 1, Dec 4, 2026, 3:22 PM MT)

- Script `pipeline/blender/escape/stone.py` with `pipeline/blender/escape/stone-shapes.json` on the branch `agent/scenes-far-bake` at `987df671`; it runs the hall of roots' script (`pipeline/blender/roots/build.py`) as the unit `escape` with the escape's shapes file. Run: `blender -b --python pipeline/blender/escape/stone.py -- --out <folder>`; it writes one file a thing and a `models.json`, and the same under `rough/`.
- It reads `world/layout.json` and `config/showcase.json` by code and no picture. 1 solid, 1 block (the script's own count): the block that falls from the roof of the hall of roots, one stone with every face made.
- The escape has no floor of its own in the layout; the shapes file names the unit whose floor the stone's masks are counted from (`floorOfUnit`), and the hall's script reads that floor from the layout.
- The files lie under `public/models/escape/made/` and are read by `src/scenes/escape/made.ts` through `units.escape.build.stone`.
- Not made yet: the wave, the rising water, the swamp over the temple.

## The flat boat (take 1, Dec 4, 2026, 3:35 PM MT)

- The same script and shapes file on the branch `agent/scenes-far-bake` at `dcb90899`: the shapes' `boards` name the flat boat's boards, and the hall's script lays them (`build_boards`): each board one worn box, set in the boat's box of the layout by shares of it; the deck's top is the height the layout's path has the walker stand at inside the boat's plan. 26 boards (the script's own count).
- The same run writes the falling block and the boat; the block's file is the same bytes as in take 1 of the stone.
- Not made yet: the rake of the boat's ends, a pole, rope, nails.

## Torrents through the side walls of the hall, a first pass (Dec 5, 2026, 7:33 AM MT)

- The shapes (`torrents` of `pipeline/blender/escape/stone-shapes.json`) with the hall's script (`pipeline/blender/roots/build.py`: `build_torrents`), on `agent/scenes-far-bake` at `49dcd0b9`. Run as above; the block and the boat come out the same bytes, and the gate's, the heart's and the hall's files too (the function runs only where the shapes hold the key).
- One file, `torrents-through-the-side-walls-of-the-hall.glb`: 2 torrents, each one sheet round across, wider and thicker the farther it has fallen, with streaks along its flow, 20 thin jets beside them and 28 low rough domes of foam at their feet; 6,800 triangles. Each leaves its wall between the heights `torrents.fromYM` gives over the hall's floor, through the hole the layout has in the wall where `each` names one and at `atZ` where it names none, at `outMps`, and falls by `gravityMps2` to the floor; no point of it comes nearer the middle of the hall than `wayClearM`.
- Surfaces: `bracket-fungus` (the water, wet mask full) and `pale-fungus` (the foam), which `main` holds; `torrents.material` and `torrents.foamMaterial` are the two lines to change when the look has `torrent-water`. The page draws the file as dressing from the escape's first state on; its row reads stand-in until the lead has looked.

## The torrents, a second pass (Dec 5, 2026, 8:09 AM MT)

- The shapes (`torrents.rag` and `torrents.spray` of `pipeline/blender/escape/stone-shapes.json`) with the hall's script (`pipeline/blender/roots/build.py`: `build_torrents`), on `agent/scenes-far-bake` at `0cf0b549`. Run as above; the block and the boat come out the same bytes.
- `rag`: each sheet's two edges are torn in and out by up to `edgeM` at the floor, in tongues along its fall; its face is broken into lumps up to `lumpM` deep at the floor. `spray`: `offTheSheet` drops thrown off each sheet and `atTheFoot` drops thrown up where it lands, each caught somewhere on its flight, each a small solid on the foam's surface; 920 drops in the file; none comes nearer the middle of the hall than `wayClearM`. 14,160 triangles.
- Surfaces and row as in the first pass.

## The look's rows laid on the made files (Dec 5, 2026, 9:13 AM MT)

- The torrents wear the look's `torrent-water` in every part (sheets, jets, foam and spray; they wore `bracket-fungus` and `pale-fungus`, stand-ins of main's look), and every point says by `_TINT` how far it is foam: 1 on the foam's domes and the drops, a share along a jet, and on a sheet at its lip, toward its foot, along its torn edges and on the crests of its streaks, in patches (`torrents.foamTint`). On `agent/scenes-far-bake` at `a752d402`; run as above. 1 files of each set change, their shapes the same point for point; the others come out the same bytes.

## The torrents, take 5 (Dec 5, 2026, 10:02 AM MT)

- Why: in the still at `escape.test` beside S13 under the look's `torrent-water`, seen by the builder, each sheet read as one smooth mound and the drops as few large pale diamonds, where S13 has streaked sheets and fine spray. The streaks are deeper and closer (`streakM` 0.12 to 0.2, `streaks` 7 to 9) on a finer net that can carry them (`alongSteps` 20 to 28, `acrossSteps` 16 to 36); the drops are thinner, longer along their fall and more (`spray.radiusM` 0.006-0.016 to 0.004-0.011, `longer` 1.8 to 3.5; 1,480 drops, 920 before). The nearest drop to the way stays 0.45 m off it, 0.25 m clear of the body. Data only (`torrents` of the shapes). On `agent/scenes-far-bake` at `53d57785`; run as above. 1 files of each set change; the others come out the same bytes.

## The torrents, take 6, torn white water (Dec 5, 2026, 11:51 AM MT)

- By the lead's note n3030 of 11:45 AM MT, point 4 (the torrents as torn white water, S13): each torrent's sheet is made as six ribbons in place of one body, one body at the lip, apart from each other, thinner and whiter the farther they fall, each on an arc of its own; 2,598 drops (1,480 before); the foam at the foot more, lower and wider (44 mounds, 28 before), so that it runs out over the floor. Nearest to the way 0.45 m as before. On `agent/scenes-far-bake` at `a211f80f`; run as above. 1 files of each set change; the others come out the same bytes.

## The torrents, take 7, the drops as fine streaks (Dec 5, 2026, 12:01 PM MT)

- Why: in the still of take 6 at escape.test beside S13 the drops read as large pale diamonds, where the picture has fine streaks of spray. A drop is thinner and far longer down its fall (6 to 14 cm long, 4 to 10 mm wide); the count, the ribbons and the foam as in take 6. On `agent/scenes-far-bake` at `787acdc3`; run as above. 1 files of each set change; the others come out the same bytes.

## The torrents, take 8: torn into more ribbons, with twice the spray (Dec 5, 2026, 3:51 PM MT)

- the lead's note n3043 of Dec 5, 2026, 3:31 PM MT (the look builder measures the right torrent at 180.8 against S13's 106.0 and names them smooth pale slopes where S13 has torn water with spray; the shapes are this builder's): each sheet is torn into ten ribbons (six before) that part sooner, lie on arcs farther apart, wander wider and grow narrower and thinner by the foot; the fan is narrower (spreadM 1.1, was 1.5); twice the spray (1,600 drops off each sheet and 1,100 at each foot); more and rougher foam at the foot (34 mounds a torrent, was 22) On `agent/scenes-far-bake` at `5cd4b5ca`; run as above. 1 files of each set change; the others come out the same bytes.

## The escape's torrents, take 13 (Dec 5, 2026, 9:15 PM MT)

- The torrents, take 13 (it holds takes 10, 11's and 12's changes): each fall is wider (1.5 m at its wall, the right one the gap's 1.0 m), thrown a little farther, made of nine broader ribbons that part later and are pinched and swollen along their fall into gouts (new key `torn.gouts` of `build_torrents`), with more and larger foam where they land, more jets and more spray; the left fall leaves its wall at z -18.3, between the piers, and the right one comes through the gap high in the right wall as before; every point carries `_FLOW` (two numbers in metres: across the fall and down it) for the look's streaks, and `_ALONG` is no longer written. MEASURED: 81,368 triangles, 4,553,052 bytes (the smaller set 34,956 and 2,526,164); `_FLOW` on 59,748 of 59,748 points; two bakes the same bytes. Seen by the builder at `escape.test` beside S13 in a scratch tree before this hand-in: the left fall stands as parted ribbons with the hall's roots showing between them, no longer one tan wall; both falls have a skirt of foam at the flood's line; the middle of the hall is open. On `agent/scenes-far-bake` at `7ce0fb67`; run as above. 1 files of each set change; the others come out the same bytes.

## The torrents, take 17 (Dec 7, 2026, 7:44 AM MT)

- the lips at the heights S13 shows from its camera (1.05 to 1.65 m over the floor, where take 13 had them 2.5 to 3 m up), the right fall beside the gap high in the right wall and not through it, each fall one wide low fan under seven ribbons, five soft streaks where fourteen sharp ones folded it, foam marks at the foot and the torn edges alone, thirty low wide humps at the feet, and fine drops of 1.5 to 4 mm where long dashes stood On `agent/scenes-far-bake` at `c37baf7a`; run as above. 1 files of each set change; the others come out the same bytes.

## The torrents, take 18 (Dec 7, 2026, 8:09 AM MT)

- Each fall narrower (spread 1.6 m) and made of ten uneven ribbons over the body, pinched deeper and ending in points, none faster than the body; the face rough at a finer grain; at the feet forty low smooth cushions under a cloud of drops (3,500 off each fall, 6,000 at each foot, 2 to 7 mm) in place of the slabs; each drop of four faces in both sets, the rough set carrying half of them. Why: in the stills of take 17 beside S13 each fall read as one smooth marble shell and the humps at the feet as slabs, where S13 has torn water and clouds of spray. On `agent/scenes-far-bake` at `15251e0a`; run as above. 1 files of each set change; the others come out the same bytes.

## The torrents, take 19 (Dec 7, 2026, 10:00 AM MT)

- On the branch `agent/scenes-far-s13` alone (the deputy's note n3063: the lips at the heights of S13 reach `main` only by the lead's addendum). Why: the deputy's note n3062 on take 18 beside S13 ("crumpled glossy cream foil with hard edges"; of the shapes "the hard folded edges"). READ from the shapes' numbers: the streaks ran 22 turns of their noise over the body's 56 steps across and two over a ribbon's 6, 0.07 m high: the face went up and down from one point to the next, and every such step was a hard fold. Numbers alone change: broad low streaks that the points carry, few long low lumps, a ribbon's width evener and its gouts shallow; no line of the builder changes. On `agent/scenes-far-bake` at `a3f020c0`; run as above. 1 files of each set change; the others come out the same bytes.

## The torrents, take 20 (on the branch `agent/scenes-far-s13` alone) (Dec 7, 2026, 10:23 AM MT)

- The colour by the file's own marks (the deputy's note n3067 of Dec 7, 2026, 10:03 AM MT: brown, dull, no white veins, no gloss): a point of a fall without foam is marked as deep water (not wet, its skin shut; `silt`), no foam lies on the streaks' crests, along the edges of the sheet and of the ribbons (`foamTint.edgeGain`) or down a ribbon; foam stays at the lip, at the foot, on the mounds and in the drops. No point of the shape moves; the surface's row is the look's and is not touched. On `agent/scenes-far-bake` at `575b7a90`; run as above. 1 files of each set change; the others come out the same bytes.

## The torrents, take 21 (Dec 7, 2026, 10:57 AM MT)

- The edges (the deputy's line of Dec 7, 2026, 10:31 AM MT, on take 20 beside `S13`: "each fall is still one hard glossy shell"; its note n3067: "Then the edges"). Each fall carries 40 narrow flat strands along the flow, which ride on the body's upper face and peel off it at their ends (new keys of the builder, `torn.ride01`, `torn.peelM`, `torn.flat01`; absent, the bytes are as before); the body stands thick behind its face down to the floor (`downM` 0.9, was 0.2), so the low camera no longer looks into a hollow under the arc; its under face swells and sinks in lumps (`underRough`); at each foot 120 small lumps of foam stand as a heap, larger toward the middle (`foam.heap`, `foam.tint01`); the drops are fewer and duller (`spray.tint01`). The lips stand at the heights of takes 17 and 18, on this branch alone; a trial beside `S13`, never the main line's state. On `agent/scenes-far-bake` at `1614c374`; run as above. 1 files of each set change; the others come out the same bytes.
- MEASURED after the hand-in: the bytes of the smaller set's file of the torrents do not always repeat. Of six bakes of this take, five gave the same bytes for all 8 files; one gave two other bytes in `rough/torrents-through-the-side-walls-of-the-hall.glb`: one number of one tangent at one point, 0.7859 against 0.7860. In the round of this take's second form the same file differed between its two bakes too. It is the exporter's way with a tangent that lies at the edge of its fourth place (the lead's note n2680, points 1 and 2); the remedy is the shapes' key `roundTangents`, which the gate, the heart and the hall use. The escape's shapes file does not name the torrents' file there in this take; the next take does. Whether takes before this one had it is UNKNOWN: each was baked twice and gave the same bytes twice.

## The torrents, take 22 (Dec 7, 2026, 11:10 AM MT)

- The foam and the strands browner, and the file's bytes made to repeat. MEASURED on take 21's still beside `S13`: at the right foot 16.7 pixels in a hundred brighter than 200 of 255 where `S13` has none. The strands carry less foam (`torn.white01` 0.12, was 0.3), each lump of foam runs from 0.08 at its foot to 0.45 at its top (`foam.tint01`, was 0.25 to 0.8), the drops from 0.1 to 0.6 (`spray.tint01`); 150 lumps a side (were 120), smaller and rounder; the strands ride higher and peel off farther (`torn.ride01`, `torn.peelM`), so that some leave the body's upper face; fewer drops, to stay under the size a hosted file may have. The shapes' key `roundTangents` now names the torrents' file (the lead's note n2680, points 1 and 2): eight bakes of this take gave the same bytes for every file of both sets (MEASURED), where one bake in six of take 21 did not. The lips stand at the heights of takes 17 and 18, on this branch alone; a trial beside `S13`, never the main line's state. On `agent/scenes-far-bake` at `006c1667`; run as above. 1 files of each set change; the others come out the same bytes.

## The great round stone before the far arch, take 1 (Dec 7, 2026, 11:28 AM MT)

- On the branch `agent/scenes-far-s13` alone (the lead's word of 8:59 AM MT, Dec 7, 2026; to `main` only by an addendum). A new key `greatStone` in the shapes file: a round stone as wide as the layout's `Round stone door`, `thickM` thick, before `Way on behind the webs` (`inM` into the hall), `sunkM` into the floor, turned `turnDeg`; its front a raised band, a sunk field, rings round a hub; its rim chipped; `blocks.each` the broken blocks in the air (size, turn, place), none nearer the way than half the body's width and `blocks.clearM`. A new file `great-round-stone-before-the-far-arch.glb` in both sets, a new row of the table's `dressing` with `onTheWay`. On `agent/scenes-far-bake` at `1c5de4a0`; run as above; the other files come out the same bytes.
- The stone stands on the walker's way; it stops no body. Said plainly in the report.

## The torrents, take 23 (Dec 7, 2026, 12:05 PM MT)

- Foam mounds at the falls' feet (the deputy's line of 10:31 AM MT, Dec 7: S13's falls have "foam standing in masses at its foot"): a new key foam.clusters; at each foot eight mounds, each one billowed mass wider than tall (0.3 to 0.45 m across, 1.3 to 2 times as long along the foot line, 0.28 to 0.5 m high), set from the foot line toward the way and, a share of them, at the two ends of the foot line; rounded heads, paler than the creases between them; 20 scattered lumps a side stay (were 150). Six forms were baked and seen beside S13; the first five were not kept (hidden inside the fall; heaps of pale stones; crumpled paper; a heap of mud with white cubes; pale spires). Without the key the builder makes what it made. On `agent/scenes-far-bake` at `8d146b2f`; run as above. 1 files of each set change; the others come out the same bytes.
