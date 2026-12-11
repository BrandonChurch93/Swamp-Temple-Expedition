# The round door's last gap for a person who holds W: the kerb on the lead's five terms (notes n3848, n3876, n3889; written 8:58 PM MT, Dec 10)

The first hand-in (head 5a1215b36, the number at 0.9) is in `README-first-hand-in-5a1215b36.md`. It must not land: on it `src/walk/escapelists.test.ts` is red (`lists1.*`, RC 1, 8:22 PM MT; my slip, the case was not run before that hand-in).

**The hand-in: branch `agent/scenes-far-gap`, head `de6982b9ca2db1f87a3cd706f1dac544da155094`** (main `0c14344736e74a5e2befee0e0e9b37a549d215a2` merged in, never rebased). Against main three files: `config/showcase.json` (M: one new number and its note), `src/scenes/escape/system.ts` (M), `src/scenes/escape/gap.test.ts` (A). No old case is changed; `world/` is untouched.

## THE HEAD TO TAKE (notes n3897 and n3909; written 9:45 PM MT by the clock; the line first read 9:47 PM, my slip)

**Head `00bd76603690ac369b907f39aba107add3fc88b8`** on `agent/scenes-far-gap`: main `1055f5aa51418a096b3e46fd54457f5240758449` merged into 272c262b7 (never rebased). Main's own lines at the end of `tests/SLOW-SET.txt` met mine there; the gap's line now lies after `src/scenes/escape/slow.test.ts 49 s`, so against main that file differs by that one line. Main had changed `src/capture/desktop.ts`, the device the gap's case holds W with, so everything was run again on this head.

All MEASURED, run `hand7` on 00bd76603: RC 0, 14 files, 146 cases, 9:33:26 to 9:44:48 PM MT; `before5` on main 1055f5aa5: RC 0. Every number of the section below holds on this head unchanged: `hand7.ends-compare.txt` is byte for byte `hand6.ends-compare.txt` (36 of 36 end where they did; least margins 0.0000 m at list 14 over all 36 and 0.2500 m at list 5 over the 25 not set back, before and after; none differs); with the number at 0 the 36 lists equal main's byte for byte (`hand7.ends0.lines.txt`, `before5.ends.lines.txt`); the take's six sums equal `before3`'s; `tsc6.log` RC 0, `parts6.log` RC 0; gap 44 of 44 and 35 of 35 through. Not run on this head: `src/scenes/escape/site-config.test.ts`, which main's slow set now names as wanting a built `dist/` (it was green in `hand6`).

## After the lead's YES (note n3897, 9:13 PM MT; written 9:31 PM MT) — the head before it, 272c262b7

**Head `272c262b7aaa0840f032556efa44cb3b02336027`** on `agent/scenes-far-gap`: main `fc15b4fe5df4c9dd547d5fb45a8c1e4f91bef175` merged in (never rebased), and one commit more, a line outside my files: `tests/SLOW-SET.txt` gains `src/scenes/escape/gap.test.ts 52 s` (52.4 s measured in `hand5`, 51.3 s in `hand6`), since a test file in neither set fails the gate beside a landing. Against main four files: `config/showcase.json`, `src/scenes/escape/system.ts`, `src/scenes/escape/gap.test.ts` (new), `tests/SLOW-SET.txt`.

All MEASURED, run `hand6` on that head: RC 0, 15 files, 150 cases, 9:17:57 to 9:29:29 PM MT; `before4` on main fc15b4fe5: RC 0.

- **(a) All 36 of walk's escape lists end where they did: YES, by code** (`hand6.ends-compare.txt`: `before4.ends.lines.txt` on main against `hand6.ends.lines.txt` on the head, by `ends-compare.mjs`). 36 of 36 end in the same state of the table, on the same feet to the last digit (farthest apart 0 m), with the same set-backs, the same end of every step, the same verdict of the walk (PASS 36 of 36) and the same standing ticks. 22 of them run 9 to 35 ticks longer on the way (the 21 round-door lists and `escape-6-keeps-moving`); the other 14 are equal in every field and sum.
- **Least margin to the water** (the walk sets a walker back when a rising water over his feet's place closes over his eyes, `src/walk/state.ts`; the margin of a tick is the height of his eyes less the top of the highest moving water that holds his feet's place; the least over every tick of a list). Over all 36: 0.0000 m at list 14 `escape-doorway-6`, tick 3393, before and after: that list is one of the 11 that are meant to be caught, and a caught list ends at 0. Over the 25 lists that are not set back: 0.2500 m at list 5 `escape-4-keeps-moving`, tick 1, before and after. No list's least margin differs (0 of 36).
- **`gapSteerInM` 0 gives main exactly.** The case in the repo: "term 3: with `units.escape.build.gapSteerInM` at 0 there is no side and all is as it was: the escape hands the same in every state, and a person who holds W stands where he stood". Beside it, by the scratch: with the number at 0 on the head all 36 lists are equal to main's byte for byte, ticks and the sums of inputs, events and last state among them (`hand6.ends0.lines.txt`, `cmp` with `before4.ends.lines.txt`).
- **(b)**, kept: "term 1: the side stands in the one state in which the door rolls shut behind him and in no other, no other system hands it, and where a body meets it the door stands at its last gap".
- **(c)**, for the known gaps: At the round door on the way out, a person who stands in the pocket beside the last gap, behind the end of the corridor's wall, and holds S alone walks back against that wall's end and stands there (from 69 of 71 places, with the kerb and without it alike); W takes him through the gap from all of them; S with A or D is not measured.
- On that head: `npx tsc --noEmit` RC 0 (`tsc5.log`), `node tools/parts.mjs --check` RC 0 (`parts5.log`); my escape files `gap`, `slow`, `escape`, `door`, `sinking`, `made`, `site-config`, `torrents-top`; `src/scenes/gate/gate.test.ts`; near's `src/scenes/logrun/sidestep.test.ts`, now on main, unchanged; walk's `escapelists`, `setbacklists`, `person.test.ts`. The performer's take: its six sums on the head (`hand6.sums.lines.txt`) equal those of main 0c1434473 (`before3.sums.lines.txt`); on main fc15b4fe5 itself the take's sums were not run.
- Words for the Decisions line: "A playability stand-in, on the lead's word of 8:15 PM and 9:13 PM MT: `units.escape.build.gapSteerInM` is 0.45, how far in metres before the round door's inner face the far end of an unseen low kerb stands. The escape hands the kerb only in the state in which the door rolls shut behind the walker; it slides one who only holds W into the door's last gap. The gap stays 0.5 m wide and `world/layout.json` is untouched; at 0 there is no kerb and all is as it was. Brandon's word overturns it."

What follows was written for the head de6982b9c, before the lead's word.

## Three things the lead must rule on (each MEASURED)

1. **Term 4, walk's lists.** `src/walk/escapelists.test.ts` is green and unchanged (11 cases), and so are `person.test.ts` and `setbacklists.test.ts`. But 22 of walk's 36 escape lists do not end tick for tick as they did: the 21 round-door lists run 9 to 12 ticks longer and `keeps moving room 6 share 0.25` runs 35 ticks longer (`before3.lists.lines.txt` on main 0c1434473 against `hand5.lists.lines.txt` on the head; the other 14 lists are equal in ticks, inputs, events and last state). Walk's walkers head slantwise for the gap's middle and, by the gap, walk along the door's face itself; the kerb's near end stands 0.1 m before that face, 0.225 m beside the gap's line, and they go round it. REASONED, not measured: no solid that steers a straight walker into the gap can stand clear of them, since it must stand before the face beside the gap, where they walk. The performer's whole take is equal in all six sums (`before3.sums.lines.txt`, `hand5.sums.lines.txt`, `cmp`).
2. **Term 1, "once the door has rolled shut".** The escape hands the kerb all through the one state `escape.logrun` (`shutRows(world).follows`), in which the door rolls shut as he comes: the escape's `moving` is given its own slot and not the gate's, so it cannot read how far the door has rolled. What the case holds instead: no body 1 m inside (`units.gate.build.shut.atGapInsideM`, from where the door stands at its last gap) is within half a body of the kerb, anywhere across. So a body meets it only once the door stands at its last gap.
3. **Term 5, "S walks back out".** From 309 of 309 places of the corridor's width on his ways with W, S alone walks him back out 1.2 m inside. Behind the end of the corridor's wall, in the gap's own lane (the pocket beside the gap, 71 places), S alone brings him out from 2 and stands him against the end of the corridor's wall from 69, with the kerb and without it alike, place for place (the case asserts they are equal): that is main's, not the kerb's. W takes him through from every one of them.

## The kerb now

`units.escape.build.gapSteerInM` = **0.45** (THE NEW CONFIG NUMBER, with its note; it was 0.9 in the first hand-in). One unseen solid, `escape.gapSteer` (`solid: true, touch: false`), low: from a step's rise under the floor to 0.45 m over it. Its near end lies 0.225 m beside the gap's line and 0.1 m before the door's inner face; it runs the door's length (2.6 m) across to 0.45 m before the face. At 0 `gapSteer` gives null and the escape hands nothing. A stand-in; nothing is drawn of it.

## The five terms, each with its case (all in `src/scenes/escape/gap.test.ts`; `hand5.*`, RC 0)

1. Only in the escape once the door has rolled shut: "term 1: the side stands in the one state in which the door rolls shut behind him and in no other, no other system hands it, and where a body meets it the door stands at its last gap". MEASURED: 72 states of the table, the side in `escape.logrun` alone; 10 presets, in none of them; see 2 above.
2. `world/layout.json` untouched: "term 2: the side is no thing of world/layout.json, and the ground of the world is as it is without it"; and `git diff --name-status origin/main...HEAD` names no file under `world/`.
3. At 0 all as before: "term 3: with `units.escape.build.gapSteerInM` at 0 there is no side and all is as it was: the escape hands the same in every state, and a person who holds W stands where he stood".
4. No old case changed: the diff names one new test file and no other. The performer's take: six sums equal. Walk's lists: see 1 above.
5. Nobody is held: "takes him through from every free place 0.1 m apart across the way, on two lines before the door, set back nowhere" (44 of 44 through, at most 866 ticks, 14.4 s, from x 1.05 z -1.35); "takes him through from every free place 0.01 m apart beside the gap's line…" (35 of 35, at most 136 ticks, the creatures' 0.08 m among them); "term 5: nobody is held: …" (22 ways, 380 places; see 3 above).

Also: "leaves the gap as it was" (on the gap's line the same ticks with and without); "fails on a broken copy" (without the side 44 of 44 stand).

## Why 44 places became 32

In the first hand-in the kerb, at 0.9 m, stood over 12 of the 44 places the case starts from, and the case counted only the places free of it (32 of 32; without the side 44 of 44: `hand4.raw.log`). Now the kerb stands at none of them, and the first case asserts that the places with the side are the same 44 as without it.

## Near's case (note n3889: "Far's guide, when it comes, leaves this case green and unchanged")

`src/scenes/logrun/sidestep.test.ts` is not on main yet. Taken unchanged from `agent/scenes-near-sidestep` 764ea43ac and laid in the tree for the run, untracked, then moved out: green on main 0c1434473 (`before3`, 3 cases) and green on the head (`hand5`, 3 cases).

## Walk's reading (note n3889, STATED by walk) beside mine

Walk: `roundDoorOf` reads as the door the moving solid nearest beyond the walls' end at body height, by no name. MEASURED by reading `src/walk/escapelists.ts`: it takes only boxes that are not turned (`turnYDeg === 0`); the kerb is a turned box, so it is not read as the door. With the number at 0.45 the lists' test is green and the lists number 36 as on main (21 at the round door). The first hand-in's red was the kerb's far end, at 0.9 m, reaching the end of the corridor's walls where the lists' walkers stand ("a walker does not come down the log run along its logged line turned round").

## The runs since the first hand-in (all in `out/work/wt-far2`, one worker; `.head` (WHO, HEAD, COMMAND), `.raw.log`, `.end` (RC))

- `lists1`: head 5a1215b36, 8:22:26 to 8:22:37 PM MT, RC 1: `src/walk/escapelists.test.ts` red, 11 cases skipped.
- `lists2`: head ea419acb5 with the rework not yet committed, 8:27:25 to 8:30:01 PM MT, RC 1: escapelists green (11); my new term-1 case red on a line of its own that was wrong (it asked for as many presets as states: 10 against 72). The line now asks for more than none.
- `lists3`: the same tree, 8:30:23 to 8:31:23 PM MT, RC 0, 8 cases.
- `before2`: main 9ebc9653a, 8:32:38 to 8:34:11 PM MT, RC 0: the take's sums and the lists' sums.
- `before3`: main 0c1434473, 8:43:46 to 8:45:22 PM MT, RC 0: the same sums (equal to `before2`) and near's case.
- `hand5`: head de6982b9c, 8:46:12 to 8:55:10 PM MT, RC 0, 12 files, 136 cases: gap, the escape's `slow`, `escape`, `door`, `sinking`, `src/scenes/gate/gate.test.ts`, walk's `escapelists`, `person`, `setbacklists`, near's `sidestep`, the two scratch sums.
- `npx tsc --noEmit` RC 0 (`tsc4.log`) and `node tools/parts.mjs --check` RC 0 (`parts4.log`) on de6982b9c.

## UNKNOWN

- On a page, with a live clock: not run by me.
- How it feels: he is stopped by nothing he can see up to 0.45 m and half a body before the door and drifts sideways to the gap; from the far wall it takes 14.4 s. His eye judges; a stand-in.
- A walker who comes with the view turned, or with A or D beside W: not measured.
- No other suite than the cases named was run.
