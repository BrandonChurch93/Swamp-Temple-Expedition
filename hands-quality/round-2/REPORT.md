# Hands quality, round 2: the lantern's glass, guard and flame

Written 3:44 PM MT, December 12, 2026 (read from the machine). Nothing here is called finished; the builder gives no score.

## Named first

- Nothing in this round bends a kit sentence or changes what a test proves. No test file is edited.
- config/look.json: two rows changed, as a commit of its own (b93db0cc, with 824a2bb9 for two numbers in a note), on the deputy's yes n4648 (STATED). look.lightGroups.lantern is untouched (MEASURED: the diff).
- Other units' judged views: landing.test and alligator.test differ from main, each only on the lantern and the machete (below, in parts). The eleven others: 0 pixels.
- alligator.test was not counted in round 1 (seven views were). Its count here holds round 1 and round 2 together, against main.

## The fault taken

Readers (STATED, brief n4609): "Murky brown glass, a tiny flame that lights nothing, no wire guard across the globe." The lead's readers on round 1 (STATED, 3:12 PM): "the lantern's hood goes near black and loses its rim"; "the flame tiny, lighting nothing, the glass hardly there".

## Heads (MEASURED)

- Code: agent/hands-quality 824a2bb92a56d78473c51494a1dbf060e9fda47e, cut from main 8f77a8ff6e78805de4325f560918f555af3e98d4. Commits of this round: 53b12d3a (the lantern's files and sheets, the two records), b93db0cc (the two look rows), 7eafe3e6 (the register by npm run parts, alone), 824a2bb9 (two measured numbers in the flame row's note).
- Bake: agent/hands-quality-bake 87cf192d63695e92d53f8bd1fed8a378db72785e. Never merged. No file importing bpy on agent/hands-quality.
- The records name the bake's branch truly (the lead's ruling of 2:56 PM, STATED): src/hands/model.json lines 3 and 555 and the six parts rows. src/hands/built.test.ts is untouched and no row is removed.

## Pictures in this folder (JPG, quality 92, unmarked)

- p1.jpg, p2.jpg: main as it stands and this build, hands.test at tick 0, by the brief's own command (preview, 1280 by 720).
- build-beside-T-B.jpg: this build's lantern (left) beside the approved picture DS L1 (right).
- landing-a.jpg, landing-b.jpg: landing.test, main and this build, whole frames (rough tier). landing-near-a.jpg, landing-near-b.jpg: the same two, the post alone, three times enlarged.
- alligator-a.jpg, alligator-b.jpg: alligator.test, main and this build, whole frames. alligator-near-a.jpg, alligator-near-b.jpg: the lantern's corner, twice enlarged.
- Which side is the build is told to the deputy alone.

## What changed (ten lines)

1. Glass: the row hands-lantern-glass is paler and clearer (colour 0.1, 0.095, 0.085 to 0.45, 0.46, 0.45; darkColour 0.05, 0.047, 0.04 to 0.2, 0.2, 0.2; clear01 0.75 to 0.85; rim01 0 to 1), so the flame and the far wires are seen through it and its edge catches light.
2. The second, whole inner skin of the globe is gone from the file: it doubled the glass and made it murky.
3. Guard: the wires are thicker (0.012 to 0.018 of the bake's measure), so they stand at this size.
4. Flame: 1.45 times as tall and 1.2 times as broad about the same middle; the row hands-lantern-flame is yellow with a pale heart (colour 1, 0.33, 0.17 to 1, 0.36, 0.05; darkColour 1, 0.26, 0.14 to 1, 0.3, 0.04; glow 2.5 to 1.5; glowCore01 0.12 to 0.25). MEASURED in the still: edge 242, 213, 89; middle 243, 224, 184. T-B: body 253, 218, 100; lower edge 253, 191, 55.
5. The burner's dome is tin, not black.
6. Lid: a dark sooted grey with a worn rim, not near black (the lead's readers' line on round 1).
7. Soot under the hood is patchy, not an even band.
8. things.json is unchanged: the flame's middle did not move, so the light's place did not move.
9. The machete's and the sheath's sheets were laid out again by the same bake (brass and copper sheets are shared with the lantern's cap); their shapes are the same (MEASURED: the same points and the same box in every part but the copper wire, whose count of points goes from 11,955 to 11,958 in the same box).
10. No view, camera, tick, test or engine file changed.

## Tests (MEASURED, one file at a time, at head 824a2bb9)

- npx tsc --noEmit -p . : exit 0.
- tests/hands/tin-tint.test.mjs 1 of 1; tests/hands/sheets.test.mjs 1 of 1; tests/hands/flame-row.test.mjs 2 of 2; tests/hands/lid-ring.test.mjs 3 of 3; src/hands/tools.test.ts 18 of 18; src/hands/draw.test.ts 4 of 4; src/hands/light.test.ts 2 of 2; src/hands/built.test.ts 8 of 8 (on this machine with the builder's own untracked copy of the bake scripts set aside; with it present line 162 reads red, and that copy is on no branch).
- Not run: the whole-world page tests, npm run gate, the whole npm test, any test of the sound.

## Other judged views (MEASURED, rough tier, 1280 by 720, main 8f77a8ff against this build)

| view | pixels differing |
| --- | --- |
| boardwalk, causeway, crossing, escape, flooded, gate, heart, logrun, roots, sideroom, spider (.test) | 0 each |
| landing.test | 2,555 |
| alligator.test | 35,665 |

landing.test in parts (x to the right, y down, from the upper left corner):

- On the post's lantern: 2,330 pixels inside x 837 to 876, y 298 to 416. Greatest difference 211 of 255 (the flame, now seen).
- On the machete stuck in the post's top: 225 pixels in small clusters inside x 930 to 944, y 119 to 243. Greatest difference 16 of 255.
- Its mirror image in the water: 0. Its light on the wood: 0. Neither of these: 0.

alligator.test in parts:

- On the lantern in his hand: 28,578 pixels inside x 0 to 406, y 478 to 719. Greatest difference 171.
- On the machete's grip in his other hand (copper wraps, brass pins): 6,943 pixels inside x 1059 to 1246, y 495 to 718. Greatest difference 130.
- On the blade's back edge: 144 pixels in four small clusters inside x 878 to 958, y 158 to 361. Greatest difference 71.
- The hands' skin, the ground, the alligator: 0 (MEASURED: every differing pixel lies in the three boxes above; SEEN by eye on the enlarged difference that they lie on the things named).

## The frame's cost (MEASURED, the still's own line, preview tier, hands.test, drawn back to back on an idle machine)

- main 8f77a8ff: 112.20 s (earlier 111.62 s). This build at 824a2bb9: 114.40 s (earlier 114.67 s at 7eafe3e6, the same picture, sha256 354e3712...). About 2.5 s, 2 in 100, slower.
- Draw calls 3,818 in both. Triangles 42,610,039 on main, 42,604,679 here.

## The landing builder's lines (n4627)

- Taken: the flame's glow is seen at the post (the pair above).
- Not taken: the hook on the face toward the boat, and the drop of 0.15 to 0.45.
- What holds the hook's place (MEASURED by reading): src/hands/places.ts, foundPose, hangs the lantern on the post's side toward the nearest point of the path (post centre 3.79, 64.38; nearest path point 3.4, 64.2; the boat at 3.1, 67.2). Tests that hold it: src/hands/tools.test.ts lines 59 to 65 (line 65: the lantern is nearer the nearest path point than the post's middle is; a hook toward +z and +x turns it red), src/hands/built.test.ts lines 425 to 433, src/hands/take-within.test.ts, tests/hands/reading.test.mjs lines 458 to 466, tests/scenes/checks.ts (gripPoint), and the performer's take. The drop is hands.build.postHookBelowTopM in config/showcase.json, a shared row. Both wait for a ruling; nothing of them is on the branch.

## What still stands beside T-B (seen by the builder; not a score)

- The lantern is seen about 53 degrees turned from his eyes (MEASURED: its heading -8.2, the line from his eyes to it 44.6), so its tubes do not stand left and right of the globe as in T-B. A trial, on no branch, is in ../trial-turned/.
- The glass has no soot at its top: one pale row gives one tone to the whole glass.
- The globe is taller and narrower than T-B's and the tubes thinner: a change of form, for a reader's line first.
- The blade, the grip, the cord and the skin are as on main: the next round takes the blade, the grip and the cord, then the skin.
- The knuckle grooves on the lamp hand are the same pixels on main and in round 1 (MEASURED in round 1: the hand's pixels did not differ); they belong to the skin's round.
- ASSETS.md carries no line yet for this round's files: a line is asked of the deputy.

## Added 4:06 PM MT: the two pairs at preview, and the hosted bytes (the deputy's n4670)

- landing-a-preview.jpg, landing-b-preview.jpg, alligator-a-preview.jpg, alligator-b-preview.jpg, and the four -near- crops with -preview: the same views, main 8f77a8ff and round 2 at 824a2bb9, drawn at the sheet's own tier (preview, 4 samples, 1280 by 720), each view at its own tick (landing.test 600, alligator.test 479) and seed 1936 (MEASURED: the stills' own lines). The sides keep the letters of the rough pairs.
- The counts in the table above are at rough and stand. At preview (MEASURED): landing.test 2,644 pixels differ: 2,435 on the post's lantern (x 837 to 877, y 298 to 416, greatest 193), 209 on the machete in the post (x 930 to 943, y 119 to 243, greatest 9); nothing else. alligator.test 36,366: 28,968 on the lantern (x 0 to 407, y 477 to 719), 7,200 on the machete's grip (x 1059 to 1247, y 494 to 719), 198 on the blade's back edge (x 878 to 958, y 156 to 361); nothing else.
- Hosted (MEASURED, by git's trees, the sum of the bytes under public/): main 533,085,252; round 2 at 824a2bb9 533,010,407: 74,845 bytes fewer than main. (Round 1 alone stood 115,209 fewer.)
- ASSETS.md: one line added for this round's ten files, a commit of its own, cd121b2a on agent/hands-quality (the code is as at 824a2bb9).
