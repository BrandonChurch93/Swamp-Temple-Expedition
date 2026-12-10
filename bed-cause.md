# The bed: which part ids own the changed px (note n3609, point 1)

Written by hero_second_builder, Dec 9, 2026, 5:49 PM MT (the clock). A measure by code. No plain still was judged by eye; no still was opened as a picture; nothing is mended.

## What was asked

The deputy's note n3609 (5:05 PM MT, Dec 9), point 1, with the lead's words: "Cause first, by code: per view, which part ids own the changed px before and after. No look round, no trial draw." For each of the six judged views whose rough pair differs, an ids still before the bed and after it, at the tier and size of the pairs; then by code which part ids own the changed px, with the count for each id.

## The two trees

- Before: `lead/batch16` `0dedd700020e2f990426081772fa338a505b4e10` (tree `3e981ddf02e4251978317e14136f21235d9de422`). Main (`6a982c0a5d9754f4ce3ad686bcec05f833703f8f`) holds it.
- After: `agent/hero-bed` `2d8a7328a2158d6edb09bd6a9f1dff522b882c07` (tree `1184053f709fa377f28000d1d3c84a383df6063c`): the one cherry-pick of `8e20d747a` and the row's write.

## The result, in short (MEASURED)

In all six views the changed px are px of water, before and after alike. The bed itself owns one changed px in one view and none in the other five.

| View | Changed px | `crossing.swamp-water-crossing` | `causeway.swamp-water-causeway-right` | `causeway.swamp-water-causeway-left` | Other |
|---|---|---|---|---|---|
| `boardwalk.test` | 8,090 | 7,680 | 355 | 54 | `causeway.bed-beside-the-causeway` 1 |
| `boardwalk.look` | 8,185 | 8,010 | 139 | 36 | none |
| `crossing.test` | 66,327 | 52,277 | 13,536 | 514 | none |
| `crossing.walker` | 536 | 536 | 0 | 0 | none |
| `alligator.test` | 23 | 23 | 0 | 0 | none |
| `hands.test` | 984 | 887 | 83 | 3 | `boardwalk.vine-curtain-across-the-boardwalk` 11 |

- The counts are the same before and after in every view and for every id. Every changed px was given to exactly one id; none was left with no part id.
- The three waters are stand-ins in `parts/PARTS.json` on both trees. The bed's row reads stand-in before and built after. The vine curtain reads built on both.
- The ids stills themselves, before against after: the same pixels in four views (`boardwalk.look`, `crossing.test`, `crossing.walker`, `alligator.test`; the same pixel hash). In `boardwalk.test` and in `hands.test` 2 px differ: the bed's, which stand in its built colour after (in `boardwalk.test` one of the two is a changed px; in `hands.test` neither is).
- So from these six cameras the bed is in sight, uncovered, on 2 px at most. What changed in the judged pictures is how the water over it is drawn.

## What the source says of the water (STATED by the code's own lines, not measured by a draw)

- `src/world/outside.ts`, line 381: "What stands in the water shows through where the surface mirrors least: the drawer blends by this share."
- `src/world/outside.ts`, line 1031: "The surface lies over what stands in the water and lets it through by the share the shader gives."
- From the record of `crossing.test` (said in my mail of 5:05 PM MT): before, the bed is one stand-in piece; after, a built model of 28,128 triangles in 6 draw calls.

Read together: the water's px carry a share of what lies under the surface, and under it the bed is another shape with another surface after the batch. That is my reading of the lines. Whether it is the let-through share alone, or also the water's mirror, is UNKNOWN: no draw was made to part the two, by the lead's word.

## How it was measured

- The changed px of a view: every px where the two plain rough stills of my pairs differ in any channel (`out/work/bed/before/<view>.rough.png` against `out/work/bed/after/<view>.rough.png`, 2720 by 1530, on this machine).
- The ids stills: `npm run still -- --scene world --view <view> --tier rough --diagnostic ids`, 2720 by 1530, the page built anew on each tree, one still at a time. Before: 5:42 to 5:44 PM MT. After: 5:45 to 5:46 PM MT. Twelve stills, rc 0 each, 10 to 22 s each.
- The owner of a px: a built model is drawn flat in its id colour (`src/core/standins.ts`, line 688); a stand-in is drawn in its id colour times a share of grey by its face, the same share for the three channels (lines 297 to 299 and 619 to 620). A colour is given to every id of the tree's `parts/PARTS.json` for which one share between 0 and 1 gives that colour within half a step in all three channels. The id colour is `colourOfName` of the part id (line 259).
- The three waters stand at a share of 0.86, as a face that looks up does. The bed stands at 0.86 before (a stand-in) and at 1.00 after (built, flat).
- The script: `out/work/bed/own.py` on my machine (scratch, not committed). Its whole output follows.

## The script's output, whole

```
part ids in parts/PARTS.json: before 348, after 348; two ids of one full colour: none
How a px is given to a part id: a built model is drawn in its id colour, flat (src/core/standins.ts, line 688); a stand-in is drawn in its id colour times
a share of grey by its face, the same share for all three channels (lines 297 to 299, 619 to 620). So a colour is given to every id for which ONE share
between 0 and 1 gives that colour within half a step in all three channels. One such id: the owner. More than one: all are named. None: no part id.

boardwalk.test: 8090 changed px of 4161600; the ids stills themselves differ in 2 px (1 of them among the changed px)
  before: crossing.swamp-water-crossing 7680 px (colour 168 91 89; share of grey 0.86)
  before: causeway.swamp-water-causeway-right 355 px (colour 190 216 90; share of grey 0.86)
  before: causeway.swamp-water-causeway-left 54 px (colour 218 137 125; share of grey 0.86)
  before: causeway.bed-beside-the-causeway 1 px (colour 202 123 67; share of grey 0.86)
  after: crossing.swamp-water-crossing 7680 px (colour 168 91 89; share of grey 0.86)
  after: causeway.swamp-water-causeway-right 355 px (colour 190 216 90; share of grey 0.86)
  after: causeway.swamp-water-causeway-left 54 px (colour 218 137 125; share of grey 0.86)
  after: causeway.bed-beside-the-causeway 1 px (colour 236 143 79; share of grey 1.00)
  px of crossing.swamp-water-crossing in the whole ids still (by the same rule, loosely): before 1053555 (7680 of them changed), after 1053555 (7680 of them changed)
  px of causeway.swamp-water-causeway-right in the whole ids still (by the same rule, loosely): before 14572 (355 of them changed), after 14572 (355 of them changed)
  px of causeway.swamp-water-causeway-left in the whole ids still (by the same rule, loosely): before 10297 (54 of them changed), after 10297 (54 of them changed)
  the bed's own px in the whole ids still: before 0, after 2; among the changed px: before 0, after 1

boardwalk.look: 8185 changed px of 4161600; the ids stills themselves differ in 0 px (0 of them among the changed px)
  before: crossing.swamp-water-crossing 8010 px (colour 168 91 89; share of grey 0.86)
  before: causeway.swamp-water-causeway-right 139 px (colour 190 216 90; share of grey 0.86)
  before: causeway.swamp-water-causeway-left 36 px (colour 218 137 125; share of grey 0.86)
  after: crossing.swamp-water-crossing 8010 px (colour 168 91 89; share of grey 0.86)
  after: causeway.swamp-water-causeway-right 139 px (colour 190 216 90; share of grey 0.86)
  after: causeway.swamp-water-causeway-left 36 px (colour 218 137 125; share of grey 0.86)
  px of crossing.swamp-water-crossing in the whole ids still (by the same rule, loosely): before 931805 (8010 of them changed), after 931805 (8010 of them changed)
  px of causeway.swamp-water-causeway-right in the whole ids still (by the same rule, loosely): before 17885 (139 of them changed), after 17885 (139 of them changed)
  px of causeway.swamp-water-causeway-left in the whole ids still (by the same rule, loosely): before 13785 (36 of them changed), after 13785 (36 of them changed)
  the bed's own px in the whole ids still: before 0, after 0; among the changed px: before 0, after 0

crossing.test: 66327 changed px of 4161600; the ids stills themselves differ in 0 px (0 of them among the changed px)
  before: crossing.swamp-water-crossing 52277 px (colour 168 91 89; share of grey 0.86)
  before: causeway.swamp-water-causeway-right 13536 px (colour 190 216 90; share of grey 0.86)
  before: causeway.swamp-water-causeway-left 514 px (colour 218 137 125; share of grey 0.86)
  after: crossing.swamp-water-crossing 52277 px (colour 168 91 89; share of grey 0.86)
  after: causeway.swamp-water-causeway-right 13536 px (colour 190 216 90; share of grey 0.86)
  after: causeway.swamp-water-causeway-left 514 px (colour 218 137 125; share of grey 0.86)
  px of crossing.swamp-water-crossing in the whole ids still (by the same rule, loosely): before 1435021 (52277 of them changed), after 1435021 (52277 of them changed)
  px of causeway.swamp-water-causeway-right in the whole ids still (by the same rule, loosely): before 94204 (13536 of them changed), after 94204 (13536 of them changed)
  px of causeway.swamp-water-causeway-left in the whole ids still (by the same rule, loosely): before 53974 (514 of them changed), after 53974 (514 of them changed)
  the bed's own px in the whole ids still: before 0, after 0; among the changed px: before 0, after 0

crossing.walker: 536 changed px of 4161600; the ids stills themselves differ in 0 px (0 of them among the changed px)
  before: crossing.swamp-water-crossing 536 px (colour 168 91 89; share of grey 0.86)
  after: crossing.swamp-water-crossing 536 px (colour 168 91 89; share of grey 0.86)
  px of crossing.swamp-water-crossing in the whole ids still (by the same rule, loosely): before 2144487 (536 of them changed), after 2144487 (536 of them changed)
  px of causeway.swamp-water-causeway-right in the whole ids still (by the same rule, loosely): before 0 (0 of them changed), after 0 (0 of them changed)
  px of causeway.swamp-water-causeway-left in the whole ids still (by the same rule, loosely): before 7287 (0 of them changed), after 7287 (0 of them changed)
  the bed's own px in the whole ids still: before 0, after 0; among the changed px: before 0, after 0

alligator.test: 23 changed px of 4161600; the ids stills themselves differ in 0 px (0 of them among the changed px)
  before: crossing.swamp-water-crossing 23 px (colour 168 91 89; share of grey 0.86)
  after: crossing.swamp-water-crossing 23 px (colour 168 91 89; share of grey 0.86)
  px of crossing.swamp-water-crossing in the whole ids still (by the same rule, loosely): before 2993647 (23 of them changed), after 2993647 (23 of them changed)
  px of causeway.swamp-water-causeway-right in the whole ids still (by the same rule, loosely): before 0 (0 of them changed), after 0 (0 of them changed)
  px of causeway.swamp-water-causeway-left in the whole ids still (by the same rule, loosely): before 0 (0 of them changed), after 0 (0 of them changed)
  the bed's own px in the whole ids still: before 0, after 0; among the changed px: before 0, after 0

hands.test: 984 changed px of 4161600; the ids stills themselves differ in 2 px (0 of them among the changed px)
  before: crossing.swamp-water-crossing 887 px (colour 168 91 89; share of grey 0.86)
  before: causeway.swamp-water-causeway-right 83 px (colour 190 216 90; share of grey 0.86)
  before: boardwalk.vine-curtain-across-the-boardwalk 11 px (colour 232 98 249; share of grey 1.00)
  before: causeway.swamp-water-causeway-left 3 px (colour 218 137 125; share of grey 0.86)
  after: crossing.swamp-water-crossing 887 px (colour 168 91 89; share of grey 0.86)
  after: causeway.swamp-water-causeway-right 83 px (colour 190 216 90; share of grey 0.86)
  after: boardwalk.vine-curtain-across-the-boardwalk 11 px (colour 232 98 249; share of grey 1.00)
  after: causeway.swamp-water-causeway-left 3 px (colour 218 137 125; share of grey 0.86)
  px of crossing.swamp-water-crossing in the whole ids still (by the same rule, loosely): before 204964 (887 of them changed), after 204964 (887 of them changed)
  px of causeway.swamp-water-causeway-right in the whole ids still (by the same rule, loosely): before 6478 (83 of them changed), after 6478 (83 of them changed)
  px of causeway.swamp-water-causeway-left in the whole ids still (by the same rule, loosely): before 844 (3 of them changed), after 844 (3 of them changed)
  the bed's own px in the whole ids still: before 0, after 2; among the changed px: before 0, after 0

The rows of the owners in parts/PARTS.json: boardwalk.vine-curtain-across-the-boardwalk: before built, after built; causeway.bed-beside-the-causeway: before stand-in, after built; causeway.swamp-water-causeway-left: before stand-in, after stand-in; causeway.swamp-water-causeway-right: before stand-in, after stand-in; crossing.swamp-water-crossing: before stand-in, after stand-in
```

The lines "px of ... in the whole ids still" count by a looser rule (three quarters of a step) and are a size for the reader only: how much water each camera sees.

## The pixel hashes of the twelve ids stills

```
before | boardwalk.test | ids | rough | 2720 by 1530 | 3d6d02ae40d04371f01ac04325f7f0e87c75236c3b4be2eebd55334be3e04f07
before | boardwalk.look | ids | rough | 2720 by 1530 | f26215aac71b1dda9781e8e32f219c38c105033eebddd9f45defbade389a1c07
before | crossing.test | ids | rough | 2720 by 1530 | 445091a172d46a43474ea35d9070add78667dca0f85d949262f6979008c9346a
before | crossing.walker | ids | rough | 2720 by 1530 | 70b774c865321423b5881e277d48ef01983c6f73be0de89efe4e40269e395dc1
before | alligator.test | ids | rough | 2720 by 1530 | 7f04f862c9a317833be346e932f3c64b2ec25ad6bd4969c052d2a1b3ee1428a0
before | hands.test | ids | rough | 2720 by 1530 | cb623c6609bf714baf52a6d38d824529a1a2ac3e0c555eb36e60a034484ff393
after | boardwalk.test | ids | rough | 2720 by 1530 | 2154ec92c069088ea6500ea3861cfb689e231dbe8336f14ce36f70ae1b4c3a28
after | boardwalk.look | ids | rough | 2720 by 1530 | f26215aac71b1dda9781e8e32f219c38c105033eebddd9f45defbade389a1c07
after | crossing.test | ids | rough | 2720 by 1530 | 445091a172d46a43474ea35d9070add78667dca0f85d949262f6979008c9346a
after | crossing.walker | ids | rough | 2720 by 1530 | 70b774c865321423b5881e277d48ef01983c6f73be0de89efe4e40269e395dc1
after | alligator.test | ids | rough | 2720 by 1530 | 7f04f862c9a317833be346e932f3c64b2ec25ad6bd4969c052d2a1b3ee1428a0
after | hands.test | ids | rough | 2720 by 1530 | 50958fef57d9a492a22473d9878eaa19677d7621b3e9824ae6314de3fe3aaa87
```

## The film pairs and the whole list

The two film pairs the bed's terms name (n3392, rule C) are drawn: `causeway.test` and `causeway.head` at the film tier are the same pixels before and after. The whole list: 24 pairs, 18 the same, 6 differ.

```
landing.test | rough | 2720 by 1530 | before dfd4c30b3bd2c973e9887496eafea79a357b057356b579c49258a7a909ae797a | after dfd4c30b3bd2c973e9887496eafea79a357b057356b579c49258a7a909ae797a | same | before drawn at 0dedd7000, after at 2d8a7328a
boardwalk.test | rough | 2720 by 1530 | before 8d209500c67bd907873f2fbd7a89d7678410487b61c2f725663980b6aeaa99ed | after fe949cb3bd3a717e4b11452650730b9edd81882c03b17c7f5ecd71c852f221ff | DIFFERS | 8090 px differ, box x 593 to 1919, y 454 to 553, largest step 16 of 255 | before drawn at 0dedd7000, after at 2d8a7328a
boardwalk.look | rough | 2720 by 1530 | before e1be67b0e0e11229b2a74039416d52b45c52ff0e43b8180b1c075b91314ae8f7 | after fb1bc48b8d04be22c88d83daa0eb8a9349028e7389e7bfae0c3b03c0a47c8dfd | DIFFERS | 8185 px differ, box x 564 to 2089, y 666 to 775, largest step 12 of 255 | before drawn at 0dedd7000, after at 2d8a7328a
crossing.test | rough | 2720 by 1530 | before e0b4ed2ace145ff8e8a40bfa32e6fc7f0e64503981b45033184f2d1a0d233bc8 | after b3e4b1fc5d0f33e62f603b3f3dc87e66173ef77b4e8eeb3cb867d485e0a6b2fe | DIFFERS | 66327 px differ, box x 0 to 2719, y 849 to 1106, largest step 93 of 255 | before drawn at 0dedd7000, after at 2d8a7328a
crossing.walker | rough | 2720 by 1530 | before 9301eaa42d4f9e8e8bd282576f097a53e0af801c7cfd21621404cf844da1e654 | after 8989d84031cd2e4f23da62cbdf3ec615d35071c8e95c1d15232e54246a2509a2 | DIFFERS | 536 px differ, box x 1729 to 1830, y 737 to 822, largest step 1 of 255 | before drawn at 0dedd7000, after at 2d8a7328a
causeway.test | rough | 2720 by 1530 | before 1b2d2f95daa0583ae77c1146c45e326f86031ad4ccbe113014f6b21d6045d3fa | after 1b2d2f95daa0583ae77c1146c45e326f86031ad4ccbe113014f6b21d6045d3fa | same | before drawn at 0dedd7000, after at 2d8a7328a
causeway.head | rough | 2720 by 1530 | before 1bedbd9107276ad257f09b2397c2e99ce7f2aff75ffca6b62015fdeb9507d33f | after 1bedbd9107276ad257f09b2397c2e99ce7f2aff75ffca6b62015fdeb9507d33f | same | before drawn at 0dedd7000, after at 2d8a7328a
gate.test | rough | 2720 by 1530 | before eeb627577e4ae26b3879de8187d26ece2d0bbf7dd0ec67d2705b2c52598f5f10 | after eeb627577e4ae26b3879de8187d26ece2d0bbf7dd0ec67d2705b2c52598f5f10 | same | before drawn at 0dedd7000, after at 2d8a7328a
logrun.test | rough | 2720 by 1530 | before 9896cac9ae9e9471727a0923baca62c295469c49fdcfadd3fc982b63ece28e51 | after 9896cac9ae9e9471727a0923baca62c295469c49fdcfadd3fc982b63ece28e51 | same | before drawn at 0dedd7000, after at 2d8a7328a
roots.test | rough | 2720 by 1530 | before 62f939c9dc7c2045c1551c75ac490a2fb31b6f8b33f12066c0bce9593b8094fb | after 62f939c9dc7c2045c1551c75ac490a2fb31b6f8b33f12066c0bce9593b8094fb | same | before drawn at 0dedd7000, after at 2d8a7328a
roots.walker | rough | 2720 by 1530 | before 2c02ba6d41e29bfd735f741052e2106205b94882a5ff4b92a459a7c11f7c06dc | after 2c02ba6d41e29bfd735f741052e2106205b94882a5ff4b92a459a7c11f7c06dc | same | before drawn at 0dedd7000, after at 2d8a7328a
roots.murals | rough | 2720 by 1530 | before d2971b9031b5cefbb77c054a0dd2e79a73c55c079340a6cef3da729de1a33d58 | after d2971b9031b5cefbb77c054a0dd2e79a73c55c079340a6cef3da729de1a33d58 | same | before drawn at 0dedd7000, after at 2d8a7328a
flooded.test | rough | 2720 by 1530 | before 0b7fdefd773e434ad7bc5bb41909cfc52dc94f90dc4240cfa51f137c7689d443 | after 0b7fdefd773e434ad7bc5bb41909cfc52dc94f90dc4240cfa51f137c7689d443 | same | before drawn at 0dedd7000, after at 2d8a7328a
flooded.under | rough | 2720 by 1530 | before 21e91710431901d8669e5174a30df5d01eacdb28220ee1238a4191441132f92c | after 21e91710431901d8669e5174a30df5d01eacdb28220ee1238a4191441132f92c | same | before drawn at 0dedd7000, after at 2d8a7328a
sideroom.test | rough | 2720 by 1530 | before f1790eed3d1988c097b5263986eecebcc4e066665278ff927da89a92e35ca085 | after f1790eed3d1988c097b5263986eecebcc4e066665278ff927da89a92e35ca085 | same | before drawn at 0dedd7000, after at 2d8a7328a
heart.test | rough | 2720 by 1530 | before 2c994db128d89c5b7b42e654363fb5aa48255fce8a14ac8213bee3c656d103cc | after 2c994db128d89c5b7b42e654363fb5aa48255fce8a14ac8213bee3c656d103cc | same | before drawn at 0dedd7000, after at 2d8a7328a
escape.test | rough | 2720 by 1530 | before 1aed53109f38f0d6df0010616f16adf3f36a1434607a4127675f291969665410 | after 1aed53109f38f0d6df0010616f16adf3f36a1434607a4127675f291969665410 | same | before drawn at 0dedd7000, after at 2d8a7328a
escape.walker | rough | 2720 by 1530 | before 413cbbcccbad1df2cd0c569fc13c7c68bffce2d90bdda65cc07e05a3dac863a9 | after 413cbbcccbad1df2cd0c569fc13c7c68bffce2d90bdda65cc07e05a3dac863a9 | same | before drawn at 0dedd7000, after at 2d8a7328a
alligator.test | rough | 2720 by 1530 | before 3e7eb42600e6fde01b3152ba58b00aa7219dd33af3ebc6fb26a730c1e2bff9a7 | after ddbda4fc56f0ec643e62848d6aa04d195742068a67696732d567573dcdea1eec | DIFFERS | 23 px differ, box x 4 to 155, y 0 to 8, largest step 1 of 255 | before drawn at 0dedd7000, after at 2d8a7328a
spider.test | rough | 2720 by 1530 | before 3894628ad1f703e74075190e344e3f4b9ebb8303566bd00b8743fbb049cb3523 | after 3894628ad1f703e74075190e344e3f4b9ebb8303566bd00b8743fbb049cb3523 | same | before drawn at 0dedd7000, after at 2d8a7328a
spider.walker | rough | 2720 by 1530 | before 7b7c4c4a272dd3f1528e3a4a482e984ee8df63ca0717d5a4f0857f947f5e50fe | after 7b7c4c4a272dd3f1528e3a4a482e984ee8df63ca0717d5a4f0857f947f5e50fe | same | before drawn at 0dedd7000, after at 2d8a7328a
hands.test | rough | 2720 by 1530 | before 6176a0986d6a29a8d65f6e8f63c26c5370adfb9d8a8ac718c3e2c36e09657cc7 | after 931bf6467557b5e004f2da8cf98a64467bccc1d3b4d815ff0f9c9137dc83dd80 | DIFFERS | 984 px differ, box x 1792 to 2719, y 904 to 1017, largest step 3 of 255 | before drawn at 0dedd7000, after at 2d8a7328a
causeway.test | film | 2720 by 1530 | before e80aed7fc385cf4da60513c9deb1ccb60d53107ad7328307c0a1c6111bf919db | after e80aed7fc385cf4da60513c9deb1ccb60d53107ad7328307c0a1c6111bf919db | same | before drawn at 0dedd7000, after at 2d8a7328a
causeway.head | film | 2720 by 1530 | before a4d67f21fa7f7abd7ad16a1c837e2c07ed407f2e8fcb2b90cc744ee450324eac | after a4d67f21fa7f7abd7ad16a1c837e2c07ed407f2e8fcb2b90cc744ee450324eac | same | before drawn at 0dedd7000, after at 2d8a7328a
pairs: 24 | the same: 18 | differ: 6 | one side lacking: 0
```

## Lines that read against each other (named, not settled)

- My paper for the bed's turn forecast no change in any judged view: its ground was that no point of the bed's top is free from any camera. That holds for sight (2 px at most here), and it missed that the water lets through what lies under it. The forecast was wrong.
- The lead's rule for the bed: "named to change: none" (n3392). Six rows changed. By n3363 (b) a changed judged view "is a change of the look and waits for Brandon's answer".
- n3392: "the register in that row alone". By file sums 28 other rows of the register differ as well (said in my mail of 3:08 PM MT).

## UNKNOWN

- Whether the changed px are the let-through share alone or also the mirror.
- Why the largest step is 93 of 255 in `crossing.test` and 1 of 255 in `crossing.walker` and `alligator.test`.
- Whether the film tier would show the same six rows changed: no film pair of a changed row was drawn.
- What the lead rules: the bed stays off every batch until he does.

## Where things lie

- On my machine, not committed: `out/work/bed/ids/before/`, `out/work/bed/ids/after/` (twelve stills with records), `out/work/bed/own.py`, `out/work/bed/own.txt`, `out/work/bed/hashes.txt`, and the pairs under `out/work/bed/before/` and `out/work/bed/after/`.
- Free on the disk after the measure: 971 MB.
