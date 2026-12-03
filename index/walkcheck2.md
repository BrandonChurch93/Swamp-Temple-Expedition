# Walk check, second reading: the state table at `origin/agent/walk` `cb3501be114fe928cc819a643dda8441eecfb1a2`

Read Dec 2, 2026, 10:45 to 10:51 PM MT, in a scratch tree of that commit outside the repo's tracked files. W = `src/walk/WALK.md` at that commit, lines from 1. MEASURED = by code or a run; STATED = read, not run; UNKNOWN. Nothing mended.

## Counts

- Proofs that fail on a break of mine: 7 of the 7 named (five sentences, ring out of turn, cues), and the eighth (acts that change no state). 31 breaks: 29 fail, 2 pass (lines 5 and 7 below).
- Findings of the walk check mended: 9 of 9 (7 as asked, 2 in another way: 5 and 6).
- Lines of the cue check done as ruled: 19 of 20; 1 done otherwise (P11).
- Findings of this reading: 3, small (F1 to F3 at the foot).

## 1. The proofs, each on breaks of my own (MEASURED)

1. Outline. `landing.dock:take:machete` gone; `gate.vines:cut:vines` leads to its own state; the last state named as the one before it; two acts of an outline change places. All 4 fail ("the outline stops at its act 26 in `gate.vines`"). Builder's test: guarded way (the last act's row gone; the outline loses an act).
2. Dead end. Two new states off `logrun.cut2` that lead only to each other: fails ("from `pit.one` ... the last state cannot be reached"). `sideroom.read:walk back` gone: fails. Builder's test: guarded way (a middle state loses its acts; every `walk back` gone).
3. Set-back. The crossing's and the log run's rising water return (row and acts) to `escape.flight`; the heart's rising water returns to `sideroom.cell`, a state the route passes by; the act of `logrun.logs:caught` alone goes elsewhere than its row. All 4 fail ("a way leads there that does not pass it"). Builder's test: guarded way, with my first check's tables.
4. Way forward. A way round of two unmarked steps past `boardwalk.curtain:cut:curtain`; `landing.boat:step off` given a second end (`toWhenDown`) past the gate; the gate asking for the machete in a hand only; the lantern not a tool that must be carried. All 4 fail. Builder's test: guarded way.
5. Comes back. Each of the 4 things back in a wrong place (`hand` for `rides` and the like): all 4 fail ("it is back at `hand`, not at its returnsTo"). The table's `returnSeconds` doubled: PASSES. The proof takes the table's own number; `ids.test.ts` ("the numbers of the table are the config's") and `walk.test.ts` line 147 hold it to the config, so a test sees the break, not the proof (F1). Builder's test: guarded way.
6. Ring out of turn. `flooded.catch2:pull:ring 1` leads to `flooded.catch1` (one catch kept); the same row loses its mark; it asks for a tool in a hand; two right pulls swap their rings. All 4 fail. Builder's test: guarded way.
7. Cues. A13 also on the no-event list; P02, named only by what a stone meets, taken off; `m19` for M19; the start loses B01; a reason of one space: all 5 fail. M19 moved to `flooded.under:pull:ring 1`, a wrong row: PASSES. The proof guards that a cue has a row, not that it is the right one; `cues.test.ts` pins M19 to the last right pull, and pins P11, L12, M10 to M12, the disc's turn, F16, the collapse and B01. The other cues rest on reading (F2). Builder's test: guarded way, all three (every named cue taken off in turn; in both; an id not in the file), reading `sound/cues.json` itself.
8. Acts that change no state. A row in `sideroom.read` with the words of `free:close:journal` that leads on; the act holding in a state that is none. Both fail. Builder's test: guarded way.

## 2. The nine findings of the walk check (W read; MEASURED where a run is named)

1. Logs: mended. `logrun.sill:cut:rope` to `logrun.cut1`, then `logrun.cut1:cut:rope`, `logrun.cut2:cut:rope`; `logrun.logs`, `logrun.logs1`, `logrun.logs2` each have their `caught` (W258 to W284).
2. `fetch`: mended. No such row (W30); `gate.socket:walk back` to `gate.backCauseway`, `gate.backFlight`, `gate.backShallows`, and `gate.backShallows:take:disc` (W210 to W216).
3. `pick up` only where set down: mended (W28; the builder's test "picks a thing up only where it was set down" passes). STATED, not run by me.
4. `disc.dropped` (W148) and `idol.dropped` (W577): mended, both have "once more, at reading distance, beyond messages.dropFarM".
5. Disc at a set-back: mended in another way. Not moved; marked as a reading of the lead's, read by the manager at 10:03 PM MT (W158).
6. Bats: mended in another way. No beat on `logrun.sill`; one bat from the burst on, in `roots.murals` to `roots.far`, `roots.backInLogRun` (W356), `escape.roots` and `escape.logrun` (W583), as kit/02-SUBJECT.md line 136 has it.
7. Marks of points 23 and 24: mended ("ruled, on the line named here", W367, W159); "in the middle of the crossing" is gone.
8. Torrent mark: mended (W590); "may slow the walker's own step" and "(it was place 44)" are gone (0 hits).
9. Snake: mended, set off by `causeway.flight:walk` (W183, W187).

The holes in the proofs named then are closed, by the breaks of part 1.

## 3. The cue check against the rulings (W read, STATED unless said)

(a) 1 F16: done. Outline `duck`, `flooded.under:pull:ring 1`, `flooded.under1:rise`, then ring 2 (W416); A13 ends at `rise` (W628); M18 on that pull (W390).
(a) 2 stones: done. `free:pick up:stone` P01; `free:throw:stone` P02 to P05 by what is met.
(a) 3 swings: done. `free:swing:machete`, H11 to H14 by what is met.
(a) 4 hand inputs: done. `set down` and `lose` name H16 to H18, H24, H25, P12, P15; `pick up machete` H19.
(a) 5 collapse: done. E08 `escape.stairTop:run`; E12 `escape.logrun:squeeze through:gap`; E13, E14 `escape.forecourt:run`; E15 `escape.flight:board:boat`; E16 `escape.boat:look back` (W558 to W565), marked as readings (W589 to W592).
(a) 6 L12: done (W356, W583); not on the no-event list.
(a) 7 side room: done. P09 `free:pick up:old tools`, `free:drop:old tools`; P10 `free:shift:bones`; P06, P07 on `sideroom.cell:read:journal` (W457).
(a) 8 F17: done, `free:hand through:water` in 17 states. F06 and the feet: `free:step`, in every state.
(b) 1 M19: done as the manager called it. Set off by `flooded.catch3:pull:ring 4` alone, "the far door sinks into the floor and stays down, and water sluices over its top once it is under the surface" (W424); the mark names the call of 10:26 PM MT with the words (W436).
(b) 2 P11: done otherwise (F3). Two rows name it: `crossing.shallows:take:disc` (W132) and `gate.backShallows:take:disc` (W216); the ruling says "alone". Both lift the disc out of the shallows; `fetch` is gone and the copy says what it was (W30).
(b) 3 M10, M11, M12: done, one mechanism row set off by each of the three cuts (W282).
(c) 1 M17: done, on the twelve pulls out of turn (W423). (c) 2 U04: done, named in the mark (W157). (c) 9 P08: done, `free:close:journal`.
(c) 3 to 8: no change was ruled; the rows stand (M08 W561, C01 W72, E05 W559).
Loose fits: the disc's turn has its order and length, M02 to M07 on `gate.fitted:turn:disc`, marked a reading (W235, W241), and its number waits (W668): done. P13 on `heart.altar:cut:roots`, P14 on `heart.freed:take:idol`: done. B01 at the start of the walk (W7): done. A13, A15 to A19: beds with a start and an end (W628 to W633): done.
Ruled before, all in: M16 "drops its catch, and the catch holds" (W422), M15 on every pull, M17, M19, the logs.

The minute the marks name: the lead's ruling and reading stand as 10:20 PM MT (W28, W241, W643); the manager's call on the far door as 10:26 PM MT (W436, W648). No mark names 10:22 PM MT. MEASURED by grep.

## 4. Runs at that commit (MEASURED)

- `npm test`: 31 files, 291 tests, all passed (136 s).
- `npx tsc --noEmit -p .`: exit 0, no output.
- `node src/walk/write-copy.mjs`: "src/walk/WALK.md: 682 lines written."; sha256 `663ce066531cdc4005ccde3e781f1618933511ea3caaa4eedef1ec9b31fd94b7` before and after; `git status` clean.

## 5. The copy (STATED)

Yes to all three. Each row names its cues by id and name where it stands; "Cues with no event" (W671) gives 36 with a reason each, the same 36 ids as my map (MEASURED); "Left for Phase 2" (W659) has seven lines. The cues of the feet are named once, under `step`, not on each walking row (W9 says so).

## Findings of this reading

- F1. `proveToolsComeBack` passes on a table whose `returnSeconds` is not the config's (kit/08-BUILD-ORDER.md line 77, "comes back (`messages.returnSeconds`)"); only the two tests named hold the number.
- F2. `proveCuesHaveRows` passes with M19 on `flooded.under:pull:ring 1`: against "a row that goes against its cue, is a finding", the proof cannot see a wrong row; pinned tests cover part.
- F3. `gate.backShallows:take:disc` names P11, against Group 3, 2 ("alone").

## Not checked

- No picture opened. Read: `proofs.ts` whole and the tests of the proofs; `step.ts`, `table.ts` and the area files not read again.
- Group 5 (events with no cue) and rows that have no cue: not looked for.
- Whether the 17 states of F17 are every state that stands in water: not counted by me.
