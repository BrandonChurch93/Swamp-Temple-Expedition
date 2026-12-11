# The second way at the round door's last gap (n4058): where it stands

Written 2:53 AM MT, Dec 11, 2026 (from the clock). By far (scenes_far_builder). Nothing here is called finished: a stand-in, his eye judges. Not handed in: one standing case would move, named below; I wait.

## What it is
A solid that stops the walker may name the point it leads to (`MovingShape.leadsTo`, a point of the plan). The part of his own move that slides along its side then goes toward that point, as long as his whole move, whichever way it lay. The escape's steering side, its round end and the ended side behind it name the gap's middle. He is turned by his own walking; nothing carries him (kit/02-SUBJECT.md line 368 holds; a case pins it).

## The tree (local, not committed, not pushed)
- Scratch tree out/work/wt-far2 on `agent/scenes-far-gap-lead`, made at 6b0963ac39ced65d58873a085890b89a8c756a81 (main 3be963e78 with the door mend merged in). The patch: out/work/n4058/lead-1.patch.
- Walk's files (named, n3814): src/walk/state.ts 20 lines in, 4 out (`alongLed` new; `moved` takes the stops that lead; the list of them where the stops are listed); src/walk/contract.ts 7 lines in (one optional field on `MovingShape` with its comment).
- Mine: src/scenes/escape/system.ts 3 lines in, 3 out (the three shapes name the point); src/scenes/escape/gap-leads.test.ts new, 4 cases.

## MEASURED (node, no page, no picture; raw logs out/work/n4058/<run>.head, .end, .raw.log)
| run | what | RC | result |
|---|---|---|---|
| tsc-1, tsc-3 | npx tsc --noEmit -p . | 0 | |
| cone-1 | the hands' sweep, 999 walks, with the change | 0 | through 915 of 999 (before the door mend 487, with it 508); stands 84; still moving 0; none that came through with the door mend fails now |
| leads-red | gap-leads.test.ts on 6b0963ac3 without the change | 1 | red as meant: cases 1 and 2. Case 3 was red by a fault of the case (it waited for a touch that the walk does not raise at a stop); mended before the green run |
| leads-green | gap-leads.test.ts with the change | 0 | 4 of 4; 513 walks to 45 degrees on both sides, not through 0; past 45 to 85 degrees 432 walks, not through 30 (counted, not held) |
| guards-gap | gap.test.ts, gap-angles.test.ts, tests/hands/route-hands.test.ts | 1 | 24 of 25: gap.test.ts 8 of 8, route-hands 12 of 12, gap-angles 4 of 5 |

The sweep with the change, through of 27 at each heading (plus: toward the door's side): -85 to +45, every 5: 27 of 27 at each (within 10: 135 of 135; within 30: 351 of 351; within 45: 513 of 513); +50: 26; +55: 27; +60 to +75: 24 each; +80: 20; +85: 17; -90 and +90: 0 (a move along the door meets nothing that leads).

## The standing case that would move
src/scenes/escape/gap-angles.test.ts line 249 (my file of the door mend 6b0963ac3, in the group trial, not on main): in the case "fails on a broken copy: the round end asked first everywhere; the side alone everywhere",
`expect(straightFaults(roundFirst).join('\n')).toMatch(/straight from .* he stands/);`
It holds that a copy which asks the round end first everywhere makes one who walks straight at the door stand, since the rim there led back into the side. With a round that names the gap, the rim leads to the gap from everywhere, so that copy is no longer broken and nobody stands. The other two lines of the case (252, 253: the side alone) and the four other cases are green.
Why the round must name the point too (reasoned from `along`, NOT run): with the side alone leading, a walker turned toward the door's side is led along the face to the round, and the rim's own part of his move sends him back along the face.

## Not run (I stopped at the red: n3455)
src/walk/person.test.ts, src/walk/escapelists.test.ts, the whole take's sums, node tools/parts.mjs --check, tests/core/page.test.mjs (never run on my machine; the page loads all three changed files).

## Ways on, for the ruling
1. Line 249 changes to a copy that is still broken: the round asked first everywhere with no point named (the old walk). What the case proves stays: short of the end, a round that does not lead makes him stand. One line of a test changes: the lead's ruling (n3838).
2. Line 249 goes, lines 252 and 253 stay: the case then proves only the side alone.
3. The second way waits and the door mend lands as it is.

## After the deputy's note n4065 (written 3:14 AM MT, Dec 11)

Branch `agent/scenes-far-gap-leads` (pushed; no landing; waits for the lead's ruling):
- 0c5ecee09209855bc3fb73d10b90e481aa895079: the second way, unchanged (walk's `src/walk/contract.ts` +7, `src/walk/state.ts` +20 −4; `src/scenes/escape/system.ts` +3 −3; new `src/scenes/escape/gap-leads.test.ts`, 200 lines).
- 627afcc59c95b1216b9c7d2a5b67b8d774414e3d: `src/scenes/escape/gap-angles.test.ts` lines 75 and 76 (2 in, 2 out): `copyAt`, which makes the case's two broken copies, strips the point named (`leadsTo`) from its parts. Lines 249, 252 and 253 stand word for word.
- 8b7596bd3 and ab1d4447bd3d68ceb1f947cc7ab091280bead73d (head): merges of main 5bd2f82ac and 524329c65.

A correction of my 2:53 AM mail (sent; the copy's clock reads 2:57 AM, the sent text says 2:59 AM: my slip in typing the time): the other lines of the broken-copy case had not been read at all, since a case stops at its first failed line. Run `angles-way1` (way 1 at line 249 only): RC 1, 4 of 5, line 252 fails ("expected true to be false"): the side alone everywhere, naming the gap, takes a walker 11 degrees off through. So line 76 instead.

MEASURED, one file at a time, logs `out/work/n4058/<name>.head/.end/.raw.log`:

| run | what | head at the run | result |
|---|---|---|---|
| angles-way1 | gap-angles.test.ts, way 1 at line 249 | 0c5ecee09 + edit | RC 1, 4 of 5 (line 252) |
| angles-line76 | gap-angles.test.ts, line 76 | 0c5ecee09 + edit | RC 0, 5 of 5 |
| person-1 | src/walk/person.test.ts | 8b7596bd3 | RC 0, 8 of 8 |
| escapelists-1 | src/walk/escapelists.test.ts | 8b7596bd3 | RC 0, 11 of 11 |
| sums-1 | the whole take's sums (scratch case) | 8b7596bd3 | RC 0; its 6 lines the same bytes as after the door mend (`cmp` with out/work/n4027/sums-after.lines.txt, rc 0) |
| parts-1 | node tools/parts.mjs --check | 8b7596bd3 | RC 0 |
| tsc-6, tsc-7 | npx tsc --noEmit -p . | 8b7596bd3, ab1d4447b | RC 0 |
| made-1 | src/scenes/escape/made.test.ts | 8b7596bd3 | RC 0, 9 of 9 |
| escape-1 | src/scenes/escape/escape.test.ts | 8b7596bd3 | RC 0, 68 of 68 |
| angles-2 | src/scenes/escape/gap-angles.test.ts | 8b7596bd3 | RC 0, 5 of 5 |
| gap-2 | src/scenes/escape/gap.test.ts | 8b7596bd3 | RC 0, 8 of 8 |
| leads-2 | src/scenes/escape/gap-leads.test.ts | 8b7596bd3 | RC 0, 4 of 4 |
| doorrolls-1 | src/walk/doorrolls.test.ts | ab1d4447b | RC 0, 5 of 5 |
| routehands-2 | tests/hands/route-hands.test.ts | ab1d4447b | RC 0, 12 of 12 |
| cone-2 | the hands' sweep, 27 places by 37 headings | ab1d4447b | 915 of 999 through; the table the same bytes as cone-1 |

Not run on ab1d4447b (the last merge brought walk's doorrolls files, a comment of tools', the two lists and PROGRESS): person, escapelists, the sums, made, escape, the three gap files, the parts check. They ran on 8b7596bd3.

The 84 not through, by heading (plus = toward the door's side; 27 places each; all 84 stand, none still moving):

| heading | not through |
|---|---|
| −90 | 27 of 27 |
| +50 | 1 |
| +60, +65, +70, +75 | 3 each |
| +80 | 7 |
| +85 | 10 |
| +90 | 27 of 27 |

Every heading from −85 to +45, and +55: 27 of 27 through. At 90 degrees either way he walks along the wall and never toward the gap.
