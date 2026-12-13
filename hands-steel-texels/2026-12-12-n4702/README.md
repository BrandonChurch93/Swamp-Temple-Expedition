# The differing texels of the machete's steel sheet, round 1 against round 2 of agent/hands-quality (n4702)

tools_builder, 5:09 PM MT, Dec 12, 2026. No bake, no draw, no test touched, nothing changed on agent/hands-quality.
Read: the bake's script and recipe at agent/hands-quality-bake 87cf192d and 4c0a7133, and Blender's own margin code.
Measured: the pushed files of 460b8647 (round 1) and 824a2bb9 (round 2), by the two scripts in this folder
(raw/measure.log, raw/trace.log). The files were read by the API into out/work/n4702 (3 MB); nothing into .git.
The scripts ran in that scratch folder beside the fetched files; the second reads the first from ../play.

## The cause, named

The bake's margin fill, in Blender's kind "adjacent faces", reads every face of the machete's mesh, whatever its
material. Round 2 relaid the copper and brass sheets (they are shared with the lantern, whose shape changed), so the
machete's own copper and brass faces moved in the square that all its sheets share. Where such a face now lies over
the rim of a steel island, the fill beside that rim is copied from another place. No drawn steel texel changed.

READ, with the lines:

- pipeline/blender/hands/tools.py line 703 sets the margin's width alone (marginPx 8); the kind is never set, so it
  is Blender's default: adjacent faces (Blender v4.5.3, DNA_scene_defaults.h line 37; bake.cc line 158).
- tools.py lines 644 to 667 (unwrap): each material's faces are laid out anew, over every thing that wears it, in
  one square, all in the one layer of places. Copper and brass are worn by the machete and the lantern together.
- tools.py line 726: one bake for the machete, the sheath and the lantern.
- Blender v4.5.3, source/blender/render/intern/texture_margin.cc (the same bytes at v4.5.5, v4.5.7 and v4.5.17;
  sha256 eab885cb...): lines 527 to 546 draw every triangle of the mesh into the fill's map, with no test of its
  material; lines 129 to 134 write a triangle's face number on each texel the bake drew, so a later copper, brass or
  wood triangle lying there replaces the steel face's number; lines 221 to 297 lead each fill texel back to the
  nearest such number, cross that face's edge to its neighbour in the mesh and copy the sheet's texel from the
  neighbour's place; line 564 fills what is left by the plain extend.
- No machete row changed in the recipe: the only file changed from 4c0a7133 to 87cf192d is tools.json, lantern rows.

## Measured

- machete.glb, round 1 against round 2: steel, wood and leather: points, faces and places THE SAME. Brass: all 462
  corners moved in its sheet. Copper: 11,955 corners became 11,958, relaid.
- The sheet's rows run as 1 - v: 0 black texels on steel faces that way (25,892 the other way).
- 1,859 of 1,048,576 texels differ. Drawn steel texels (centre in a steel face): 295,826; differing among them: 0.
  All 1,859 are fill texels: 70 are touched by a steel face at its rim (the hands' own count was 67, by its own
  mask, which I do not hold); 1,789 lie in the ground beside the faces.
- Every one of the 1,859 lies within 10 texels of a drawn steel texel over which a copper or brass face of the mesh
  lay in one round and not in the other (1,858 within 9). CONTROL: 7,711 fill texels lie farther than 10 from every
  such texel: 0 of them differ.
- Four clusters. The largest, 1,215 texels, x 373 to 382, y 816 to 959 (144 rows), lies beside the blade's back
  (faces at y 0.024 to 0.025 m, 4 mm thick, 70 mm long): brass faces over the drawn steel within 3 texels of it:
  round 1 0 texels, round 2 405. Mean light of the fill there: round 1 47 (527 of the 1,215 are black), round 2 199;
  the drawn steel beside it 94. The second, 578 texels: brass over the rim 0 then 104; fill 148 then 205, steel 180.
  The two small ones (37 and 29 texels): copper over the rim 7 then 16, and 0 then 9.
- Main's steel sheet is round 1's (sha256 c238815e..., last changed Dec 8).

DEDUCED, not measured: which face number the map held at each rim texel (that needs Blender's own order of the
triangles). NOT RUN: a bake. This machine has no Blender; a bake needs Blender 4.5 (about 1,200 MB unpacked,
which does not fit over the floor of 700 with 962 free) and the bake branch's tree.

## Can round 2's steel sheet be made equal to round 1's on the faces?

On the faces it is equal already: every drawn steel texel is the same in both. What differs is fill.

1. The whole sheet equal: carry round 1's file (309,481 bytes, c238815e...) in place of round 2's. The steel's
   points and places are the same, so the file fits round 2's machete.glb. It changes that file, its bytes and sum
   in public/models/hands/models.json and src/hands/model.json, parts/PARTS.json and the ASSETS line. DEDUCED: the
   blade's back edge then draws as on main. It BENDS A KIT SENTENCE: the record would name a sheet that the round's
   own bake commit did not write (kit/06-ASSETS.md, Built assets: the script is the recipe): the lead's ruling.
2. The bake mended so that no other material's face is read (the margin's kind set to extend, one line beside
   tools.py line 703, on the bake branch): the steel sheet then no longer moves when the lantern does, but every
   sheet's fill is written anew once, equal to neither round. That is a bake and a look round of the hands.

For the lead's eye: neither round's fill beside the blade's back is the steel's own colour (94): main and round 1
have it dark and half black (47), round 2 pale (199). Which reads better on the blade's back edge is a look
question, not mine.
