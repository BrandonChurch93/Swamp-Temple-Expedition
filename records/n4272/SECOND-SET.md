# n4272: the second set on `agent/hands-look-r1`, the blade by measure, and three answers by code

Hands builder, Dec 11, 2026, Mountain Time from the clock. A trial on its branch: nothing lands by it, nothing is scored here.

- Branch `agent/hands-look-r1`, head `5d59358308ef870acf47335375b50efbd371c252`, tree `b3d5af349ac32388fa7afc5ac48b61debfc07fcb`: `config/look.json` alone differs from main `592a510f8` (the file is made whole from main's by `raw/look-r1c.py.txt`).
- The one draw, counted first (`raw/count.txt`): `npm run build -- --mode working` rc 0, 24 s; `npm run still -- --scene world --view hands.test`, film tier, 16 samples, 2720 x 1530, preset boardwalk, tick 0: rc 0, 950 s, ended 8:58:57 PM; free disk 1,256 MB before, least 1,101 MB (floor 500), 1,250 MB after. The record names the commit, not dirty.
- The stills (under `out/work/hands/`, not in git; sent to the deputy by name):
  - before, main `592a510f8`: `n4259/hands.test.before.png`, sha256 `44b374f2ea62d00074b48f64046c8eb847daf5ce95c7bfd803c6e27821022b4c`;
  - after-2: `n4272/hands.test.after2.png`, 5,498,892 bytes, sha256 `ee702ee1589ac9c9b7eb5c6f5af1c39f9be808bf8cc705f3570b9fddf6500a99`; its record `n4272/hands.test.after2.json`, sha256 `e29e30b481bbfaaa09b5c743f4763f8e7b569a48b3e9c6f7f2794b4f0422f1ac` (here `raw/hands.test.after2.json`);
  - the pair, before on the left, after-2 on the right, unmarked: `n4272/hands.test.pair2.png`, sha256 `61090c19bc76a2e8b401bfd30c950355a2f271aa15d96956689498de1f3ac8f9`.

## The second set, every number (was: main's)

| row | key | main | set 1 | set 2 |
|---|---|---|---|---|
| `machete-steel` | `sheetTint` | [1.9, 1.9, 1.85] | [1.6, 1.55, 1.3] | [1, 1.05, 1.35] |
| `machete-steel` | `metal01` | 0.3 | 1 | 0.5 |
| `machete-steel` | `roughness01` | 0.4 | 0.35 | 0.35 |
| `walker-skin` | `reliefM` | 0.0005 | 0.002 | 0.005 |
| `walker-skin` | `roughness01` | 0.8 | 0.65 | 0.8 (look's line; the lead's n2480) |
| `lanternThroughByName.walker-skin` | `share01` | 0.3 | 0.1 | 0.1 |
| `lantern-flame` | `glow` | 2 | 6 | 6 |
| `hands-lantern-tin` (own row) | `sheetTint` | [1, 1, 1] in `lantern-tin` | [0.45, 0.55, 0.5] | the same: "keep it" (n4272) |
| `hands-rusted-tin` (own row) | `sheetTint` | [1, 1, 1] in `rusted-tin` | [4, 3, 2.2] | the same |
| `hands-lantern-glass` (own row) | `clear01` | 0.94 in `lantern-glass` | 0.8 | 0.75 |
| `hands-lantern-glass` | `colour`, `darkColour` | [0.5, 0.48, 0.42], [0.3, 0.28, 0.24] | the same | [0.1, 0.095, 0.085], [0.05, 0.047, 0.04] |

The three `wearsNote` of `surfaces.wearByUnit.hands` now begin with "The build's starting number", the words `tests/world/look.test.ts` asks of every note (look's line of 8:33 PM); a walk of the file by the test's own rule finds no note without them.

Named plainly: the draw was asked for the blade. The glass's and the skin's numbers ride in the same draw because they are numbers of the hands' own rows on the trial branch (n4262) and each is a thing of its own in the picture; one word and they go back.

## 1. The blade by measure

All MEASURED by code on the pictures themselves, unmarked; values 0 to 255 as the files hold them; "spread" is the standard deviation; "light" is 0.2126 R + 0.7152 G + 0.0722 B.

- T-A's blade: a mask drawn by code over the blade alone in `references/approved/Swamp Temple Expedition - DS M1 - 2720x1530.png` (read, not changed; a polygon shrunk by 4 pixels; 271,432 pixels; looked at cut out on black, no mark on the picture). T-A's ground: a ring 5 to 30 pixels round that mask (the wet rock).
- My blade: every pixel in the blade's box whose green rose against its red from the before to after-1 by more than 10 (the blade is the only thing set 1 turned green): 130,213 pixels, the same mask for all three stills. Behind it: a ring 10 to 40 pixels round that mask.

| | mean R, G, B | spread R, G, B | light, mean | light, spread | light at 10 %, 50 %, 90 % | the ground behind, light | blade over ground |
|---|---|---|---|---|---|---|---|
| T-A | 131.8, 131.0, 136.2 | 44.0, 42.8, 42.0 | 131.5 | 42.9 | 90, 119, 201 | 67.6 | 1.95 |
| before | 127.1, 118.8, 114.8 | 35.4, 35.2, 36.3 | 120.2 | 35.3 | 88, 108, 197 | 48.1 | 2.50 |
| after-1 | 81.4, 92.4, 60.5 | 35.0, 36.1, 29.4 | 87.8 | 35.3 | 59, 74, 169 | 48.0 | 1.83 |
| after-2 | 79.2, 76.7, 85.1 | 32.2, 31.6, 34.0 | 77.8 | 31.8 | 52, 65, 150 | 47.6 | 1.63 |

- T-A's flat (light up to 170, 78 % of the blade): 112.4, 112.0, 117.9; its ground edge (light over 170, 22 %): 201.2, 198.9, 201.7.
- What the measure says of the before: its blade is as light as T-A's and as spread; what differs is its hue (red 8 over green, blue 4 under: a pink-lilac; T-A's is red 1 and blue 5 over green: a blue-grey) and what is behind it: the swamp behind my blade is darker (48) than T-A's rock (68), so the same blade stands 2.5 times over its ground where T-A's stands 1.95 times.
- A line of n4272 against the measure, not settled by me: "darker than the scene behind it". T-A's own blade is LIGHTER than its ground, 1.95 times. I aimed at T-A as measured: T-A's hue, and T-A's light in the share of its ground (131.5 x 48.1 / 67.6: a mean of 93.8, 93.2, 96.9), darker than the before.
- How the numbers were found: two stills give, for each of red, green and blue, what the light gives a matt face and what the surround gives a mirror (`raw/measures.json`; the model: a pixel = light x albedo x (1 - metal) + surround x (0.04 (1 - metal) + albedo x metal), albedo = the sheet's mean [0.227, 0.214, 0.282] x `sheetTint`). The surround measures green ([0.28, 0.39, 0.16]): that is set 1's mint at `metal01` 1. At `metal01` 0.5 (between the two measured ends) the aim asks `sheetTint` [1.02, 1.05, 1.35].
- The result: no green; a blue-grey (red 2.5 and blue 8.4 over green; T-A 0.8 and 5.2); the edge lighter than the flat (150 at 90 % against 65 at the middle; T-A 201 against 119); but DARKER than the aim: 77.8 against 93.5, and 1.63 times its ground against T-A's 1.95. The model overshot.
- A third set by the same measure, not drawn: `sheetTint` [1.4, 1.6, 1.8] (each of set 2's times the share its colour fell short, in linear light), the rest as set 2. One draw of about 950 s on the deputy's word.
- "Pitted" (T-A): no number of the row pits a carried sheet. `surfaces.pitsByName` does (dark specks and dents by a made noise), but the table is ruled for stone faces and `tests/world/pits.test.ts` reads it: a row there for `machete-steel` is a ruling. Not done.

## 2. The lantern's glass, by code

- What draws it: `src/world/surfaces.ts` 1614 to 1617: a surface with `clear01` over 0 is a plain see-through skin, `opacity = 1 - clear01` (`clearOpacity`, 1367), drawn after the others, writing no depth. Nothing bends, nothing darkens what is behind, and no edge is brighter than the face (the row's `rim01` is 0 and is the sun's rim on a fuzz, not a glass's).
- What it wears: the lantern's file gives the glass no sheet (`public/models/hands/lantern.glb`, material `lantern-glass`: no colour sheet; MEASURED by reading the file), so its colour is the row's `colour` [0.5, 0.48, 0.42] and `darkColour` [0.3, 0.28, 0.24] by the made grain: a pale cream, lit by the sun and the fog as any face is.
- So a pixel of the glass is `clear01` of what is behind plus `1 - clear01` of a lit pale face: it ADDS a pale veil. MEASURED on the stills (box x 640 to 820, y 930 to 1090 against the water beside it, x 400 to 560): before (0.94) the glass 84.6 beside 85.8: nothing; after-1 (0.8, my number) 89.4 beside 85.8: lighter than what is behind it, a milk. That was my fault in set 1: 0.8 made it cloudier.
- T-B, MEASURED on the picture itself, unmarked (the glass's upper half, x 1190 to 1540, y 640 to 800, against the fog behind, x 500 to 900, y 560 to 900): the glass 94.6 (spread 37) before a ground of 155.8: the glass TAKES light away (a grey soot), 0.61 of its ground, with thin bright lines.
- The smallest mend, numbers of the hands' own row `hands-lantern-glass` alone: a dark `colour` and `darkColour` (a soot) so that the share the glass adds is dark, and `clear01` a little lower so that it shows. In the second set: `colour` [0.1, 0.095, 0.085], `darkColour` [0.05, 0.047, 0.04], `clear01` 0.75. MEASURED on after-2, the same boxes: the glass 51.9 beside 85.8: 0.60 of its ground (T-B 0.61).
- What no number gives: the bright thin lines at the glass's edge and the soot only at its top: an edge term of a clear surface in `src/world/surfaces.ts` (look's file), or a sheet for the glass (a bake).

## 3. The hands, by code

- What the skin wears now (`surfaces.byName.walker-skin`; the hands' files give it no sheet inside the glb, the sheets stand beside them, `public/models/hands/models.json`, `maps.walker-skin`):
  - a colour sheet, `walker-skin.colour.png`, 2048 x 2048, times `sheetTint` [0.62, 0.6, 0.58] (`surfaces.ts` 884). Looked at whole, unmarked: it HOLDS pale nails at the finger ends, darker bands at the knuckles' creases, hair on the forearm, a paler palm;
  - a height sheet, `walker-skin.height.png`, times `reliefM` as a bump (`surfaces.ts` 869, 946, 955): raised veins and tendons, crease bands at the knuckles, pores. `reliefM` was 0.0005 (half a millimetre of the whole sheet's range), 0.002 in set 1 ("the hands are the same", n4272), 0.005 in the second set;
  - ONE roughness for the whole skin, `roughness01` 0.8 (`surfaces.ts` 911, 957), ruled by the lead's note n2480: a nail, a crease and the back of the hand shine alike. No sheet of roughness is read for a carried thing;
  - `through01` 0.04 and the lantern's share (`lanternThroughByName.walker-skin.share01`, 0.3 on main, 0.1 in the trial).
- What T-A and T-B show of a hand: NONE. MEASURED by a look at both, unmarked: T-A is the machete and its sheath on a wet rock, T-B the lantern on a rock; and `keys` of `config/showcase.json` names the unit hands at T-A and T-B alone. There is no picture to aim a hand at; a new one is an ask first.
- The smallest thing, smallest first:
  1. Knuckles and veins: `reliefM` up, so that what the height sheet holds stands. A number of the hands' row; 0.005 is in the second set's draw. MEASURED on after-2: the fists' means do not move (right 76.8, 53.9, 36.4 against 77.3, 54.2, 36.5; left 81.3, 58.4, 41.5 against 82.0, 58.8, 41.9): a relief changes no mean; what it changes is for the deputy's eye.
  2. A matt skin: `roughness01` over 0.8. A number, but the lead's own ruled one (n2480) and look's line of 8:33 PM keeps 0.8: it needs the lead's word. Not changed.
  3. Nails that read as nails: a nail shines where skin does not, and one roughness cannot say so. Either look reads a roughness from a sheet for this surface (`src/world/surfaces.ts`, look's; the sheet itself is a bake), or the nails get a material of their own with a row of its own (a bake of the two hands).
  4. Knuckles as shapes: the mesh (a bake).

## 4. Fingers, option 1: held for one word

- What it is: a sideways turn of `index_1`, `ring_1` and `little_1` in `bonesOf` (`src/hands/rig.ts` 83 to 92), after the turn between open and shut, by one number of degrees.
- The case it changes: `src/hands/rig.test.ts`, "turn every bone from its open turn to its shut one by the share a hand is shut, by the shortest way, each a whole turn" (lines 69 to 91): it asks that the open and the shut turn of every bone be the file's own to six places; with a parting, three bones are not.
- Why it is not built yet: the number has to come from `config/showcase.json` ("Every number ... comes from config/showcase.json"), a new key under `hands.build`, and the Never list keeps `config/` from a builder. `src/hands/skin.json` is no place for it: it is written by the hand-in script from the bake. Two lines against each other, not settled by me: n4272 "Option 1 on a branch of its own, from main" and "Never change a file under ... config/". Asked of the deputy.
