# Walk check: the state table at `origin/agent/walk` `71592c4`

Read against `origin/main` `bf4b1e9`, Dec 2, 2026, 9:38 to 9:49 PM MT. S = `kit/02-SUBJECT.md`, W = `src/walk/WALK.md`, lines from 1. MEASURED = by code or by a run in a scratch copy; STATED = read, not run; UNKNOWN.

## Findings that should change the table

Rows (step 1):

1. `logrun.sill:cut:ropes` to `logrun.felled` (W202, W209, W217). MEASURED: one act on the sill fells all three logs, and `logrun.felled` is in no set-back. S99: "A cut rope drops its log to the floor." S81: "A rope may still be cut, and a cut log drops, stays down and is walked round". Change: one cut, one log; the logs still swinging can get the walker.
2. `gate.socket:fetch:disc` (W179, `areas/04-gate.ts` 18): a row the kit does not have. MEASURED: a walker who never took the disc has it in the hands at the gate and never leaves `gate.socket`. `hands.items.disc.foundAt`: "the crossing, in the shallows by the causeway steps". Change: `walk back` rows to `crossing.shallows`, as `boardwalk.curtain:walk back` does; drop `fetch`.
3. `pick up` (`step.ts` 146 to 151): a thing set down has no place. MEASURED: machete set down in `landing.run`, walker moved to `landing.dock`, `pick up machete` there: ok. S327: "a message floats above the dropped thing"; "If the walker goes more than `messages.dropFarM` away". Change: keep the state a thing was set down in; `pick up` is good only there. Until then the `walk back` rows are not needed for a thing let go.
4. `disc.dropped` (W127) and `idol.dropped` (W436) lack the showing "once more, at reading distance, beyond messages.dropFarM" of `machete.dropped` (W52). S332: "A thing the walker needs later is treated the same way once it is taken". Change: the same showing.
5. `step.ts` 232: after a set-back a disc that is down or lost stays there. S314: "after a set-back each tool is in the hand or on the place where it rides". Change: the disc comes to the hands (only the crossing's fall can bring it about), or mark it.
6. No bat beat in area 5. `creatures.small`, bats, `area`: "6 (and one now and then in 5)". S136: "After that one bat now and then crosses high up, in the hall of roots or the log run (cue L12)". Change: a beat on `logrun.sill` and one in the hall after the burst.
7. Marks of points 23 and 24 (W284, W285, W136) say "The kit leaves it open; this reading is the table's". The trigger is ruled. S136: "at the walker's first cut into the hanging roots there (the path stop at z -14.6) or when he passes z -17.0, whichever comes first". S126: "two or three times as the walker wades". Open are only S483 "How many, their paths and the timing" and S484 "Where and when". Change: mark the trigger as ruled with lines 136 and 126; drop "in the middle of the crossing", which is the table's own.
8. Torrent mark (W447): "may slow the walker's own step" is not in the call of 9:31 PM MT as it was passed to me; "(it was place 44)" names nothing a reader can find. Change: drop both, or the manager confirms the first.
9. The snake (W157, W161) is set off by `causeway.vines:cut:vines`. S108: "The walker coming near." Change: set it off by the act that brings the walker to `causeway.vines`, as the frogs are by `landing.boat:step off`.

Proofs (step 2), MEASURED with broken tables of my own (`mine.test.ts`, scratch only, never committed):

- Outline: the flooded room's outline loses an act; the last area has no outline; the last state lies past the outline's end. All three caught.
- Dead end: a state that only loops on itself; two states that lead only to each other; every act out of the heart's first state asks for the disc in a hand. All three caught.
- Set-back: the logs return to `logrun.past`, row and act: caught; act alone: caught. The same with `logrun.past` listed first among its area's states: NOT caught, and the four other proofs pass on that table. Cause: `proofs.ts` 108 takes "before" from the order of the rows. Change: prove that every way from the first state to a state of the obstacle goes through `to`.
- Way forward: an unmarked act from `boardwalk.curtain` to `boardwalk.cut` that asks for nothing: NOT caught. Cause: lines 146 to 153 follow `to` and never `toWhenDown`, so on the real table that search stops at the spider (28 states, from `roots.fallen` on, are never seen) and its fault cannot fire. A second marked act from the same state, written before the real one, asking for one tool: NOT caught (line 156 keeps one act a state); written after it: caught. Change: follow `toWhenDown`; keep every marked act of a state.
- Tools: one tool with `returnPlace` `lost`: caught; all `found`: caught; all `done`: NOT caught by this proof (the dead-end proof finds it); all `down`, the machete back on the ground and not at the sheath: NOT caught. Cause: line 205 compares with the table's own `returnPlace`. Change: the proof reads the place from `returnsTo` and `ridesAt` itself.

Rule 9, MEASURED by grep under `src/walk/`:

- `HANDS = 2` (`table.ts` 16) and `'both' ? HANDS : 1` (264). `hands` holds no count; `hands.items.*.hand` holds "main", "other", "both", "either". Yes, it should come from the config: count the single hands named there (two), and fail when "both" stands without two. No new key is needed.
- `does` by position: `b.beat(spider, 0)` to `5`, `b.beat('alligator', 0)` to `3`. Only checked to exist: a line added or moved in `creatures.*.does` puts other words on the row and nothing fails. Change: look up by the line's first words, or pin each in a test.
- Counts wired into rows: `logrun.logs` "beside the three logs"; `flooded.two`, `flooded.three`, `flooded.open` with `rings[0]` to `rings[3]` (`areas/07-flooded.ts` 17 to 29). Change: build them from the layout's lists.
- `SUBJECT_FILE` (`copy.ts` 8) is a path literal. The other look-up keys fail at build when a source lacks them, as the maker says (STATED, `table.ts` 109 to 125, 192 to 205).

The copy, read as new to the kit (STATED): it can be followed from start to end. Unclear: acts are written two ways (`take machete`, `landing.dock:take:machete`); `caught` is never told as what the world does; "stow machete; stow lantern; take disc" does not say that both hands must be free; the bats' words print twice and their mark four times; the long ring names; W14 does not say what happens when both hands are full (S331).

## The maker's open points

- Ring out of order: step 1 needs a row, after a ruling (S102: "All rings pulled in the right order."). The mark stands till then.
- Rings without the murals uncovered: no kit line shuts them; the mark is enough.
- Stop order for ring order: right as marked (S469: "Their order is read off the murals (SP8)").
- "Flash and set-back" in the crossing: keep. Two lines read against each other: `world/inventory.json` lists areas 5, 6, 9; S106 "Settled (SP2): and 2a, for the fall off the broken end." and `danger.causes[0].unit` "crossing". The kit and the config hold.
- Side room from `flooded.open` only (W306): S83 "widened at its left end to meet the side doorway" puts it on the ledge at any ring count. Optional, so a mark in step 1; rows in Phase 2.
- S276 to 288, the "not under 1 s" of S292, S307 to 311: Phase 2 (S285 names `npm run walk`). S326, S327: the words are in; the metres are Phase 2; the place of a set-down thing is step 1 (finding 3). S331: MEASURED already in `step.ts` 90 to 100, against the maker's word that it is not brought in.

## Checked and found right (MEASURED unless said)

- `npx vitest run src/walk`: 3 files, 22 tests passed. `npx tsc --noEmit -p .`: exit 0. `node src/walk/write-copy.mjs`: 465 lines, byte for byte the branch's copy.
- All 15 mechanisms of `world/inventory.json` have a row; all 7 causes of `danger.causes` a set-back, with the layout's points; all 8 messages the config's words; every `does` line of spider, alligator and `creatures.small` is in the copy.
- The 13 marked rows cover the eleven named points; lines cited and readings for the landing wake and points 3, 4, 5, 6, 12, 17, 18 equal S469 to S485 (STATED). The torrent has no state and no set-back.
- "thin roots" and the far door that sinks are in `world/layout.json`.
- No barred word under `src/walk/`, file names included. Walk keys of the config equal on `71592c4` and `bf4b1e9` (only `window` differs).

## Could not check

- A table whose `returnSeconds` is very large: my first run with it ended in heap out of memory after 79 s; cause not isolated. UNKNOWN.
- Whether a walker who waits in `escape.altar`, `escape.farDoor`, `escape.stairTop` or `escape.hallDoor` is caught (S308): no row; Phase 2. UNKNOWN.
- Pictures: none opened. The readings of the open points rest on the kit's words alone.
