# Causeway water, round 2: the front edge closed, the wings dry

Written 3:27 PM MST, Dec 12, 2026. Build: branch agent/causeway-water-quality, head 53ae545b098bbe11c92d769e083c06e1a64b5883 (its pixels are those of 182ea805; after it only test files changed; three commits titled "Trial, not pushed" are pushed now, as the try the lead allowed), cut from main 8f77a8ff6e78805de4325f560918f555af3e98d4. Not landed; nothing here is judged. MEASURED = I ran it and saw it; STATED = told to me; UNKNOWN = not known.

BENDS, waiting on the branch: (1) the manager's choice 4, "One level for the whole site", by an added body for the Causeway alone (STATED: Brandon's yes, 1:02 PM; the lead's ruling A, 1:45 PM). (2) src/scenes/causeway/causeway.test.ts changes three lines of main's: 17 and 38 (STATED: the lead's yes of 2:56 PM, with the weir and only with it) and 47 (two sheets proved, now exactly four; STATED: ruling A, 1:45 PM). All else there is added. (3) The weir is a try (the lead's word, 2:56 PM). (4) The sides and the back of the raised water are NOT closed: the lead's condition is not met there.

## Ten lines

1. The fault taken: the water's edge hung bare. At the front each wing's own stone (its made file, no new part, no layout row) is drawn once more 3.6 m outward: x 5 to 8.6, z 17 to 20, top 0.00 (src/scenes/causeway/pond.json `weirs`, draw.ts `weirs`). MEASURED.
2. The water's skin went from 0.03 to -0.04: under the tops of the wings, the weirs and the paving (0.00), so that nobody stands in water he is not counted in. The wings and weirs are dry stone. MEASURED.
3. The mirror of the higher water is cut to the water's own box on the screen (src/world/outside.ts, commit 7109c643): 0 pixels changed, the cost over main fell from +14..20 % to +7..8 % (cost.txt). MEASURED.
4. crossing.test: a wall of the causeway's stone runs out both sides of the flight, as S03 shows one; the bare hanging edge is gone from that frame. The weirs are not in the frame of causeway.test or gate.test. MEASURED.
5. causeway.test: water lies beside the way as a thin band between the kerbs and the far heads, which stand in it; less than round 1 showed, since the wings are dry now. No water runs on the steps yet. By my eye a small gain in the judged view; the round's gain is the edge in crossing.test.
6. Still open, 0.4 m each side at the front (x 8.6 to 9), outside crossing.test's frame (half its width at z 20 is 7.77 m); a trunk of the crossing (centre -8.5, 17; radius 1.1) stands in the left one.
7. Sides (x -9 and 9, z 4 to 20) and back (z 4, x 5.5 to 9 each side): the skin ends in air 1.16 m over the lower water. Not closed. See "The edges".
8. Tests, one file at a time: 24 files, 330 cases, all green at the head: weir 4, pond 5, causeway 7; the eight of src/scenes/causeway/sample 109; tests/scenes checks 9, checks-parts 11, hero-files 2, hero-fallen 14, hero-waters 10, causeway-vines 5, ground-kinds 4, near 5; tests/world upper-water 8, outside 22, water-drawn 7, index 37, surfaces 71. Not run: the page tests, npm test, npm run gate, npm run budget, any sound test. MEASURED. tsc: exit 0. MEASURED.
9. Other places' views, rough 640x360: eight at 0; crossing 31849, boardwalk.test 6031, boardwalk.look 6755, hands 1731, alligator 859 (12 over 8 levels), gate 10337; own view 5169 (counts.txt, pairs under for-ruling/). MEASURED.
10. Not touched: world/layout.json, config, kit, references, checks.ts, surfaces.ts (since round 1), the swamp's water numbers, any view, camera or tick.

## What the approved pictures show at each edge (MEASURED by eye; I looked at the three pictures only)

- Front, S04 (Causeway): the water stands level with the paving. Thin threads fall over the riser of each step, and a fall pours over the lip on each side, between the flight's side wall and the head's plinth, with foam at its foot. So in S04 the water leaves at the front by falling: over the steps and beside the flight.
- Front, S03 (Crossing): a wall of cut stone at the paving's height runs out both sides of the flight to big trunks. The steps read dry; no falls. S03 and S04 differ here.
- Front, S05 (Gate): not in frame.
- Sides, S04: the water runs out to mist and trunks, with lily patches; no edge is seen. S03: the wall ends at trunks; what is behind is mist. S05: not in frame.
- Back, S04: the water reaches the temple's base; the far heads stand in it. S05: wet paving with puddles across the foot of the frame; no body of water and no weir in frame.

## The edges: how each is closed or hidden

- Front: closed by the wings and the weirs, in the wings' own cut stone (the same made file, so the same courses and growth), dry, 4 cm over the skin. Open 0.4 m each side (line 6).
- Sides: NOT closed. From the deck no edge is seen in the one picture drawn from the walker's place (deck/walker-at-preset-causeway.rough.png): the water goes to mist. MEASURED, one picture. By arithmetic, from the deck (|x| under 1.4, eye about 1.6 m) the skin's rim hides the lower water for 6 m and more beyond it. From the crossing and the boardwalk the side is seen end on, behind the weirs' ends: UNKNOWN whether it reads; look at the pairs.
- Back: x 1.4 to 5.5 meets the gate's forecourt paving (top 0.00), 4 cm over the skin: closed. x 5.5 to 9 each side hangs 1.16 m over the gate's water round the forecourt, and a walker at the forecourt's side edge can turn and see it. Not drawn from there (no view of mine looks that way, and I change no view): UNKNOWN how it reads; by arithmetic it is a bare straight edge. This fails the lead's condition until closed.
- My plan for sides and back (round 3, the files in my folder only): a bank, not a wall: silt and roots rising from the bed to the skin along x 8.6 to 9 and along z 4 to 4.6 outside the forecourt, made by a script of my folder in materials the look already has, as one more file of the bed's part (parts.json of my unit, then `npm run parts` as its own commit); mist as today behind it. If the lead would sooner have mist only or more lengths of the wings' stone, say so. Raising the gate's water is another unit's and is not asked.

## The walker (MEASURED by a probe of the walk, fresh state and the last state of the way; not committed)

- On a wing his feet are at y 0.000: 0.04 m over the raised skin (-0.04) and 1.2 m over the only water the walk knows there (-1.2). He is counted wet only where a water's top is over his feet (src/walk/state.ts line 411, `waterYM > feet[1] + EPS_M`, EPS 1e-9); depth counted 0. So: dry by the count and dry by the picture.
- He cannot reach the weirs: held on the wing at x 4.98 to 4.99 (the weir begins at x 5), at z 17.006 at the back, at z 20.0 at the front.
- From the deck at z 16, 10 and 5 his feet reach x 1.387 at y 0.000 (the skin begins at x 1.4).
- From the gate's forecourt he is held at z 4.037 (x 3 and x -3) and at x 5.498, feet at y 0.000. At z 4.00 to 4.037 his feet's point is 0.037 m inside the skin's plan, 0.04 m over it. He does not stand in or under the water anywhere I tried. No stop is asked.
- The kept take `whole` (41158 ticks): 3236 ticks at z 4 to 20, |x| at most 0.036; never on a wing.

## Main's lines changed in the test files

`git diff --numstat 8f77a8ff`: causeway.test.ts 13 added, 3 removed; pond.test.ts 103 added, 0 removed (new file); weir.test.ts 87 added, 0 removed (new file).
Main's lines removed or changed, word for word:
- 17: `import { builtVines } from './draw.ts';` now `import { builtVines, weirs } from './draw.ts';`
- 38: `    expect(models).toEqual([...vines, ...heads]);` now `    expect(models).toEqual([...vines, ...heads, ...weirs(sources)]);`
- 47: `    expect(list.filter((thing) => thing.is !== 'model' && thing.is !== 'standin')).toEqual(waters.map(builtWaterOf));` now eleven lines: exactly four sheets, the first two equal to `waters.map(builtWaterOf)` as before, the other two pinned by their own x, z and top written out (-0.04). This is round 1's change (ruling A); it is beyond 17 and 38 and waits for the lead.
My own unlanded lines changed this round (the helper's yes, 3:04 PM; reason: the lead's ruling of 2:56 PM): the height 0.03 to -0.04 in causeway.test.ts; pond.test.ts now proves the skin under the wings' and the paving's tops by less than 0.1 m (it proved over them); weir.test.ts proves the weirs' top over the skin.

## Pictures here

pair/p1.png, pair/p2.png (the judged view, preview 1280x720); <view>-build-beside-<S>.png; <view>-before-build-<S>.png; for-ruling/ (build left, main right: three at preview, seven at rough); deck/ (the walker's own view at the presets causeway and gate, rough 1280x720); counts.txt; cost.txt.
