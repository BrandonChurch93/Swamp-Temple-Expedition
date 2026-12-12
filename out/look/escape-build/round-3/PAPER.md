# The Escape, round 3: things before light. The torrents torn, the spray round, the far shaft back, the paving through the flood

Builder: escape_light_builder. Round: 3:15 PM to 4:13 PM MT, Dec 12, 2026. Code: branch `agent/escape-build`, head `b1ed019d6`, six commits on round 2's `f729370aa`, cut from main `8f77a8ff6`. Nothing here is a score: a reader scores. Nothing here is landed: three of the commits wait for the lead's ruling.

## Why

The lead's ruling of 3:12 PM MT: round 2 gained nothing (3 against 3 of 10). To do: "make broken water, with gaps, streaks, foam and mist at the foot, not one sheet"; "the spray reads as square confetti: soft round puffs"; "keep round 2's paving seen through moving water"; "Keep the doorway's shaft and the warm haze of the build before."

## What waits for a ruling (each a commit of its own)

1. `5bc404275`, `tests/world/risen-air.test.ts`: three lines turned (the deputy's notes n4653, n4662). A change of what the case says. Word for word, before:

```
    expect((risen.uSpread as number[][])[far][1]).toBeGreaterThan(0);
    expect(farSplit.passM).toBe(farSplit.everyM);
    expect(farSplit.everyM).toBeGreaterThan(Math.max(...farShaft.opening!.size));
```

After:

```
    for (const k of ['uSpread', 'uSplit', 'uGap', 'uHaze']) expect((risen[k] as unknown[])[far], k).toEqual((wayIn[k] as unknown[])[far]);
    expect(farSplit).toEqual(look.inside.shaftSplitByFire[farShaft.name]);
    expect([farSplit.across, farSplit.everyM, farSplit.passM, farSplit.softM, farSplit.wanderM, farSplit.wanderEveryM, farSplit.haze01, farSplit.spread01]).toEqual([[1, 0, 0], 0.28, 0.13, 0.1, 0.08, 1.3, 0.3, undefined]);
```

   Before, the case said the far shaft ("Hole in the roof above the webs") thins below its hole and stands in one gap wider than its opening. Now it says the far shaft keeps the way in's rays: its spread, gaps and haze in the air are the way in's, and the row's split is the way in's row of `inside.shaftSplitByFire`, in numbers.
   - RED on the row of round 1 (`5d9895b68`'s `config/look.json`, in a scratch tree) and on the row of round 2 (at `5bc404275` itself): rc 1, `AssertionError: uSpread: expected [ 0.9500000000000002, 0.6 ] to deeply equal [ 1, +0 ]`, `tests/world/risen-air.test.ts:124`.
   - GREEN on the row of round 3 (`6f0f087bf` and the head): 10 passed, rc 0.
   - So the one commit `5bc404275` is red by itself, and `27ab8fb16` after it; the row that turns it green is two commits on. The other order would have left the old lines red on the new row.
   - LEFT UNTRUE, for a ruling: every other line of the file stands untouched (n4653, point 3), so two lines now say what the case no longer holds: its title ("the far one thinning below its hole") and the comment over the three lines ("The far shaft's glow thins below its hole (on the way in it does not), and it stands in no rays: one gap, wider than its opening."). I asked to turn those two; the lead ruled at 4:25 PM MT: not now (see the section added below).

2. `ee3d8abdd`, `src/world/surfaces.ts` (with the row's reading in `src/world/look.ts`): torn water. Four keys a row of `surfaces.byName` may leave out, all four or none: `tear01`, `tearM`, `tearOverM`, `tearFoam01`, each with its note key (`tear01Note`, `tearMNote`, `tearOverMNote`, `tearFoam01Note`). Read only where the surface's grain runs with the flow. A row without them, or with `tear01` 0, is drawn by the same code path as on main. Added: `tests/world/torn-water.test.ts`, four cases, no standing case touched; its second case proves that every surface of the look file, by every way its grain is found, has the same shader text, letter for letter, without the keys. The tear does not move: a surface's shader has no time.

3. `5d9ef161c`, `src/world/flying.ts` (with `look.ts`): round particles. One key a row may leave out: `puffSoft01`, note key `puffSoft01Note`. A surface without it, foam, and the white of the view of the light wear three.js's own plain material, as on main. With it a particle is drawn as a disc that thins toward its rim, laid over what stands behind it without writing depth. Added: `tests/world/flying-round.test.ts`, four cases, no standing case touched.

Only the row `torrent-water` names any of the five keys.

## What else was done

- `27ab8fb16`, `water.risen`, numbers only (n4640): `rippleSlope` 0.3 to 0.15, `sightOverM` 0.4 to 0.8, `seeIntoM` 0.4 to 0.8, `foamCover01` 0.2 to 0.3, `foamPatchM` 0.18 to 0.1, `foamSoft01` 0.12 to 0.06. `tests/world/risen-water.test.ts`: 12 passed, rc 0.
- `6f0f087bf`, the rows. The hall's row of `inside.risenAirByArea`: `softTimes` 0.62 to 0.95, `backTimes` 0.9 to 0.99 (the way in: 1 each); the far shaft names the way in's split (0.28 m gaps, 0.13 m wide) in place of the one 10 m gap of rounds 1 and 2, and no `spread01`. MEASURED this round: the shaft at the far doorway of the build before is this shaft's rays of the way in; my one gap of round 1 took it away. The row `torrent-water`: `tear01` 0.5, `tearM` 1.6 and 0.05, `tearOverM` 1.0, `tearFoam01` 0.7, `puffSoft01` 1.0.
- `b1ed019d6`: one note's measured numbers set right, words only.

## Measured

- Build rc 0. `tsc` rc 0 at the head.
- 68 test files run one at a time at `6f0f087bf`, 602 tests, all pass, none failed: the 50 of `tests/world` (the two new ones among them), `tests/scenes/hero-escape-torrents.test.ts`, `tests/creatures/spider-table.test.ts`, `tests/core/look-gather.test.ts`, and 15 under `src/` that read the look. At the head (a note's words more): `look`, `risen-air`, `risen-water` run again, 8, 10 and 12 passed.
- THE OTHER UNITS' JUDGED VIEWS, main `8f77a8ff6` against `6f0f087bf`, each at rough, 1360x765, its own state, tick and seed (the counts are at rough, not preview: twenty views twice over at preview is some three hours of drawing). Pixels differing of 1,040,400:
  - roots.test 0, roots.walker 0, roots.murals 0, spider.test 0, spider.walker 0, heart.test 0, flooded.test 0, flooded.under 0, sideroom.test 0, logrun.test 0, gate.test 0, hands.test 0, alligator.test 0, causeway.test 0, causeway.head 0, crossing.test 0, crossing.walker 0, boardwalk.test 0, boardwalk.look 0, landing.test 0.
  - So no other unit's judged view sees the risen sheet, the tear or the round particles differently from main.
- THE ESCAPE'S OWN TWO VIEWS, the same way: escape.test 1,033,054 px differ (99.3%), by more than 8 of 255 in 482,019 (46.3%: upper third 28.9%, middle third 39.6%, lower third 70.5%); escape.walker 1,039,090 px (99.9%), by more than 8 in 510,054 (49.0%: upper third 24.8%, middle 44.7%, lower 77.6%). They lie over the whole frame, most in the flood.
- Brightness, all at preview 1280x720 save where said (the plain mean of the three colours, 0 to 255, at 680 wide; share under 40; mean of the upper two fifths; mean of the lower third). Round 2's paper weighted the colours otherwise, so its numbers are not these:
  - Judged copy: 81.6; 15.7%; 67.7; 93.3.
  - Round 2: 73.6; 25.2%; 52.2; 93.6.
  - Round 3: 89.8; 17.0%; 67.1; 110.7.
  - S13: 84.8; 23.8%; 78.3; 85.8.
  - Way in, roots.test: 71.6; 25.2%; 68.3; 70.2.
  - Round 3 with the spray at 0.03 m (scratch): 90.2; 17.0%; 67.1; 111.1.
  - So the roof and the walls stand just under the way in's (67.1 against 68.3), as the row holds; the whole frame is brighter than the judged copy and S13, by the pale torrents and the flood in the lower third.
- HOSTED: bytes added to `public/`: 0. By git's trees, `public/` holds 533,085,252 bytes in 694 files at main `8f77a8ff6` and the same at the head.
- Disk: 4,826 MB free at the last draw.

## Pictures (unmarked, plain paste; JPG, quality 92)

KEY: every panel is escape.test (the camera of S13, the preset `escape`, tick 900, seed 1936, no inputs) at the preview tier, 1280x720, 4 samples, save the way in's panel, which is roots.test at its own state (the preset `roots`, tick 0, seed 1936), the same tier and size, and S13, which is the approved picture scaled to 1280x720.

- `three-escape.test-tick900-preview-1280x720-judged-left-round3-middle-S13-right.jpg`: the judged copy (agent/perform-report 02b52df09, views-1b9ffa497/escape.test.png; its tier as round 2's paper names it, not checked again), round 3 (`6f0f087bf`, pixelSha256 c0efdb57ecd0c4f0...), S13.
- `pair-escape.test-tick900-preview-1280x720-round2-left-round3-right.jpg`: round 2 (`f729370aa`) and round 3.
- `pair-escape.test-tick900-preview-1280x720-spray-0.012-left-0.03-scratch-right.jpg`: round 3 as committed, and the same with one number of `config/showcase.json` changed in a scratch tree only: `units.escape.build.torrents.spray.sizeM`, before 0.012, after 0.03. Not committed (n4640).
- `pair-preview-1280x720-way-in-roots.test-left-escape.test-right.jpg`: the hall on the way in (this head, which draws roots.test as main does at rough, 0 px) and round 3.

## After the lead's ruling of 4:25 PM MT (the deputy's note n4687), added 4:31 PM MT; no code changed

The lead: "The three turned lines are not yet allowed." "Title and comment are not turned now. The branch stays at b1ed019d6 so the head and the reader's panels agree; the round's paper quotes old and proposed new. If round 3 goes on, lines, title and comment land true together in one commit; if not, none of it lands." So nothing more is pushed to `agent/escape-build`; its head is `b1ed019d6`. The three lines stand turned on that branch only (commit `5bc404275`), old and new word for word above. The ask above to turn the title and the comment is answered: not now.

The case's title, as it stands (`tests/world/risen-air.test.ts`, line 95), word for word:

```
  it('lays the row on the hall while its water has risen: its mist, the thrown-back light in it, every shaft dimmer, the far one thinning below its hole; and takes it off again', () => {
```

Proposed:

```
  it('lays the row on the hall while its water has risen: its mist, the thrown-back light in it, every shaft dimmer, the far one in the way in\'s rays; and takes it off again', () => {
```

The comment, as it stands (line 123), word for word:

```
    // The far shaft's glow thins below its hole (on the way in it does not), and it stands in no rays: one gap, wider than its opening.
```

Proposed:

```
    // The far shaft keeps the way in's rays: its spread, its gaps and the haze between them are the way in's, and its glow does not thin below its hole (on the way in it does not either).
```

READ in the tests (read, not run for this line): does any other case still guard the hall's far end against reading as stacked bars with the water risen? NO. In `tests/world/risen-air.test.ts` the word `split` stands in three places: the case of the three lines (line 126), the case of the cones (line 155, which only picks out the shafts for which the row names a tint or a split) and the case of the refusals (line 182, gaps that leave the opening's face). The three old lines were the only ones that held the far shaft, with the water risen, to "no rays: one gap, wider than its opening". With them turned, the nearest case is of the way in: `tests/world/inside.test.ts`, line 514, 'lays the light of the hall's gap and of its far hole through in gaps, the beam as rays seen edge on from the door and the far hole as thin rays before the way on, ...'. It holds the way in's row for the far hole to rays (across the hall, 4 to 8 gaps, between 0.1 and 0.5 of its light let in, `softM` under `passM`) so that "no pale flat column stands at the rear"; by the turned lines the risen row equals that row, so those bounds reach the risen state, but they ask for rays and do not guard against bars. The same case holds the gap in the right wall to 1 or 2 gaps (against "a large striped patch on the paving"), on the way in; the risen row names no split for that gap, so it is the way in's. The one case that names bars ('not hard bars', line 456) is of the flooded room. No case counts bars or stripes in a picture of the hall with the water risen.

## The S13 mirror pair, hosted at this push

`out/look/escape-build/s13-view/escape-s13view-pair-mirror-S13.png`: 3,060,702 bytes, git blob `7daf4870b360c21dce6af81399e78288bc54d930`, the builder's copy `out/work/s13view/pair-mirror-S13.png` of the measure of S13 (written 3:04 PM MT, Dec 12, 2026), byte for byte. Not opened again at this push.

## What it did not do

- No mist at the foot. `water.risen.foamFootM` 0.2 with `foamFoot01` 0.8 was tried in a scratch tree: `tests/world/risen-water.test.ts` red at line 384 (the feet's foam may not reach the band before the camera). Not taken; no check loosened.
- No falling block in the judged frame, by the lead's word that its state stands. What the still tool would need (not built): 1. The blocks start to fall only at a walker's act of the walk's table (`src/scenes/escape/system.ts`); the judged state is the preset `escape` at tick 900 with no inputs, in which that act never comes, and a slot made at once holds a block either unfallen or fallen whole. 2. The still tool makes a view's world from its preset with an empty list of inputs; it would have to take a take's inputs up to a tick for a view, or a state that names the share of the fall. 3. Either is a change of the judged frame's state. In the performer's whole take the fall begins at tick 36,085 (measured, mailed 3:24 PM MT).
- No roof hole with a bright shaft like S13's: every shaft is capped at the way in's strength, and no new opening and no light without a source (the lead, 2:08 PM MT).
- The walls: not made warm or mossy. Their rows are the roots unit's, not mine.
- The torrents' shapes are the made file's, a stand-in; the tear is laid on them and stands still.
- The spray's size is not changed (see the pair).

## Not checked

- No film-tier draw. No page test and none of the `.mjs` tests were run. The sound's tests: none run.
- The flood at phone size: an older note of `sightOverM` says that at 0.8 the sheet once read as a wet floor at phone size. Not looked at in this round.
- The other units' views at preview: counted at rough only.
- The head `b1ed019d6` was not drawn: it differs from `6f0f087bf` by one note's words.
- Whether a reader sees any of this as a gain.
