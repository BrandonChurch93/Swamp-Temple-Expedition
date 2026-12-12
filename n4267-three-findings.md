# Three findings that end in look's rows (note n4267, Dec 11, 2026): words only, nothing built

## 1. The stair-stepped edges on the lantern at film tier (found by hands)

The cause: I agree, as read. MEASURED in the files: `shadow.mapSize` 4096 and `shadow.normalBias` 0.12 in
config/look.json; src/world/outside.ts, dressModel, sets `castShadow` and `receiveShadow` on every mesh it dresses,
carried ones too; only the sun throws a shadow. STATED by hands, not measured by me: the map spans 83 by 60 m (then
a texel is 83 / 4096 = 2 cm) and a texel covers 30 to 45 pixels on the lantern. The film tier's samples move the eye
and never the map, so they cannot soften a step that lies in the map.

The mend hands names (no map shade on carried meshes): one line, but I would not take it as it stands. MEASURED:
the sun's strength is not switched off inside (outside.ts sets `sun.intensity` by the group's strength and the view
of the light alone), so inside it is the map that keeps the sun off a thing. A carried mesh that takes no map shade
would then stand in full sun under the canopy and, UNKNOWN until drawn, inside the rooms.

The smallest mend I would try instead: a carried surface (`carried01` over 0) takes ONE shade for the whole thing,
read from the same map at the carrier's place (the shadow's place set from one point in the surface's vertex lines,
a few taps round it averaged so that it fades and does not pop when the walker crosses an edge), and it casts none
into the map. No step can show on it, and it still goes dark under the canopy and inside. About fifteen lines in
src/world/surfaces.ts and outside.ts behind one optional key of the look file; left out, all reads as today.
UNKNOWN until drawn: both mends. Tried at hands.test and at one view inside, film tier, before and after.

## 2. Hands' diff of config/look.json (branch agent/hands-look-r1, commit b2106ef4e, read against main 592a510f8)

My one line is in the mail. What stands behind it:
- MEASURED: the diff touches config/look.json alone (222 lines in, 16 out); rows changed: `machete-steel`,
  `walker-skin`, `lanternThroughByName.walker-skin`, `lantern-flame`; new: `wearByUnit.hands` and three rows
  `hands-lantern-tin`, `hands-rusted-tin`, `hands-lantern-glass`. `lantern-flame` is named by the hands' files alone
  (config/look.json, public/models/hands/models.json, src/hands/).
- STATED (a script that walks the file as tests/world/look.test.ts does; the test itself not run on that branch): three
  notes lack the words the test asks of every note, "the build's starting number":
  `surfaces.wearByUnit.hands.lantern-tin.wearsNote`, `.rusted-tin.wearsNote`, `.lantern-glass.wearsNote`. One case of
  tests/world/look.test.ts would fail until they hold those words.
- The blade at `metal01` 1: my first line to hands (8:33 PM MT) said the surfaces mirror no surroundings and the
  blade might go black. That was WRONG, my fault, and I corrected it to hands at 8:34 PM MT. MEASURED: src/world/outside.ts
  builds a surround picture of the fog bank, the canopy and the water (`look.surround`), blurs it by roughness and
  sets it as the scene's environment, so a metal surface mirrors it. The line that stands: yes to the three numbers
  as a try; if the "pale lilac" stays, its cause may be the surround's colour, which is my side, and I take it.
- The skin at `roughness01` 0.6: less rough is more sheen, which reads more waxy, not less; the relief and the lower
  share of light through the skin work the other way. I would keep 0.8 unless the pair of stills shows otherwise.
- The flame's `glow` 6: yes as a try; the kit's line holds (kit/04-LOOK.md line 80): bloom "Never veil the subject".

## 3. The ground under the alligator's view, "a repeated blotch pattern" (found by near)

MEASURED in config/look.json: the row `silt-floor` lays its grain every 0.5 m by 0.5 m (`grainM` [0.5, 0.5]), with
`furrow01` 0.1 and `moss01` 0.2, and is seen through shallow water; the water's weed has specks of 0.16 m
(`weedSpeckM`), cells of 0.25 m at a shore (`weedShoreCellM`) and fine patches of 1.4 m (`weedFineM`) in patches of
9 m. UNKNOWN which of the two the eye reads as the blotch: one draw with the weed's cover at 0 and one with the
silt's grain at 2 m would tell, at the alligator's view, ticks 479 and 404. No build of it until the helper says.

And far's line (its mail of 7:55 PM MT): the light group `dusk` of config/look.json is read by no file of src
(src/world/index.ts takes four names: sun, sky, openings, lantern), though the kit asks dusk from the round door
out. I agree with the reading; the mend is in src/world/index.ts and outside.ts (the escape's outside state gives
sun and sky way to dusk). No step on it until the helper says.

## 4. Room waters' change in src/world/pool.ts (note n4239; branch agent/roomwater-flood-sheet, head c76e85993, read against main 0dae9b1ae)

My line: yes, as read, with two things named.
- MEASURED by reading the diff: the numbers `wear()` puts back (the silt's colour, the two sights, the two shares of
  light, the ripples' slope) are set nowhere else in pool.ts than where the water is made, from the same keys, so
  putting them back changes nothing. The near distance it hands to `risenOf` and `feetOf` is the one main already
  hands to `wetRoomOf`. The risen lines are laid in every room's water and gated by `uRun.w > 0.5`; the sum `onTop`
  runs in the loop of the cones for every water (a small cost, no change of the picture).
- So "every other water as today" rests on stills, not on the shader's letters: two views so far (flooded.test,
  heart.test, STATED by room waters). I would ask one more with room water before it lands: sideroom.test.
- It clashes by text with my own trial in the same file (agent/look-alligator-trial, the lamp's shine on a wake,
  laid after the top sheet's last line): MEASURED, git's trial merge of the two heads reports one conflict, in
  src/world/pool.ts alone (config/look.json, index.ts and look.ts merge by themselves). Whichever lands second I
  merge by hand: the lamp's piece goes after `gl_FragColor = vec4(shown, 1.0);`, and one anchor of my new test
  (tests/world/alligator-trial.test.ts, the line that names the old last line) moves to the new one. No meaning changes.
