# The wall end: he comes round a wall's end as along a wall's face

Engine_builder, 4:04 AM MT, Dec 12, 2026. The lead's order of 1:44 AM MT, Dec 12 (the deputy's note n4409): "he
slides past a wall end as along a wall's face; no solid moved; the scan's cases in the quick list." Nothing here
is marked built or complete. A change of what a test proves is in it, by the lead's word on ask 72: see The throat.

Branch agent/core-wall-end, from main 0b1baf1ec424eef4c1cb5ad9ad8b0621ea4ae7fd. Three commits:

| commit | what |
|---|---|
| 3e7dd878643df577885034ad49813faa7f1ace9a | the cases alone: src/walk/wall-end-scan.test.ts (the scan's 61 stands, by preset, heading, tick and place: one second after that tick he is further than his body's width from the place; and the start heading 320), src/walk/wall-end.test.ts (walk's five cases on a flat floor, as the file stands on agent/walk-wall-end cb6349523); their two lines in tests/QUICK-SET.txt |
| e50ab2112bd4232c337baed434df855e53722be1 | the mend, src/walk/state.ts alone: `roundEnd()`, used in `moved()` only where no other part of the step is free. Walk's lines from cb6349523, applied as a diff; his branch is not merged |
| dc643ec1c7d406b164586a7c4115c86e056eacee | by the lead's word on ask 72 (n4454), one commit by itself: src/scenes/flooded/throat.test.ts |

No solid of world/layout.json or of any scene is moved. The walker of no test is changed.

## What a visitor gains

Where he walked into the end of a wall, a post or a corner and stood dead, his own walking now carries him round
it. First met at the near mooring post of the landing.

## Measured (raw logs: red-green/wall-end/, each with WHO, HEAD, COMMAND, RC)

| what | head | result | log |
|---|---|---|---|
| the two new files | 3e7dd8786 | RED, rc 1: 64 failed, 4 passed | wall-end.txt |
| the two new files | e50ab2112 | GREEN, rc 0: 68 passed | wall-end.txt |
| the quick list whole | e50ab2112 | RED, rc 1: 327 files, 326 passed, 1 failed; cases 3,296 passed, 1 failed (the throat, below) | wall-end-quick.txt |
| the quick list whole | dc643ec1c | GREEN, rc 0: 327 files passed; cases 3,297 passed, 1 expected fail, 2 skipped | wall-end-quick-2.txt |
| the throat's file | dc643ec1c | GREEN, rc 0: 5 passed | wall-end-throat-green.txt |
| walk's slow files, each alone | e50ab2112 | walk 12 of 12, pass 7, rings 8, scatter 11, behind 10, loglists 9, setbacklists 4, boats 14, escapelists 11, person 8, person-route-keys 5, src/scenes/logrun/walk 5, src/perform/person 5, src/perform/whole 134 of 134: all rc 0 | wall-end-slow-*.txt |
| src/walk/person-coarse.test.ts | e50ab2112 | rc 1, 4 of 5: line 99 gives 41,158 ticks for 41,152 and three other sums. STATED by the deputy (n4443): the same red on main 0b1baf1ec alone, so not the wall end's | wall-end-slow.txt |

NOT RUN on dc643ec1c: the slow files (the commit changes one test file of the quick list). NOT RUN on any head of
this branch: the slow files of the escape, the landing's boat way, the creatures, the hands and the page.
To do before the hand-in, by the lead's word (n4454): main merged in once the pin of person-coarse line 99 has
landed, and person-coarse run on that head: the wall end must leave line 99 as pinned.

## The scan's 720 walks, main's walk beside the mended one (MEASURED, a scratch probe, node only)

Ten presets, 72 headings each, W held 12 seconds. Numbers: red-green/wall-end/wall-end-compare.txt.

- 616 walks are the same to the last bit; 104 differ.
- Stood at the end of the 12 seconds: main 433, mended 417. Of the 104: 87 stand in both, 16 stood on main and
  walk on with the mend, 1 walks in both.
- How far apart the two end, of the 104: 17 under 1 cm, 17 from 1 to 10 cm, 8 to 0.5 m, 7 to 1 m, 26 to 2 m, 18 to
  5 m, 11 to 10 m; the most 9.04 m (crossing, heading 215).
- Set back: 46 and 46. No floor under his feet: 0 samples. His body more than 2 cm in a solid: 0 samples.
- Ticks in which he moves at under a tenth of his walking speed: main 41,940, mended 42,157 (of 518,400 each).
- Metres walked in all: main 3,931, mended 4,129.

## The throat (ask 72; the lead's word in n4454)

src/scenes/flooded/throat.test.ts held that in the flooded room WITHOUT its unseen side he stands in the throat at
the three headings and only S frees him: S, S, S. With the wall end a sidestep no longer stands dead against a
corner there: it slides him round that solid's end and out, a body's width off. MEASURED: D at heading 275 (A
moves him 6 mm and stands), A at 280 and at 285. He still walks into the throat and stands, 0.200 to 0.206 m from
each corner, without the side; with it he stands outside the throat as before, and A frees him at all three.

The commit dc643ec1c, a test file alone:

- The broken copy's list of keys is D, A, A, exact (the line that was 146; now line 155). The line after it, that
  he stands within reach of both corners, is as written (now line 156) and is reached and green.
- Which line of the whole room's case the broken copy fails: none of those it had (D and A are sidesteps). So, by
  the lead's word, that case now holds A, A, A exactly: a new line, 146. Shown red on purpose: a scratch copy of
  the file whose whole room's case is handed the room without the side fails at that line, D for A at heading
  275, rc 1 (wall-end-throat-red-on-purpose.txt). The scratch copy is not in git.
- The two titles and the file's head say what is so now.

## Added 4:39 AM MT, Dec 12, 2026: the other slow files, and five standing lines the wall end moves (AN ASK, the lead's to rule)

Twenty-eight more slow files, node only, each alone on dc643ec1c (logs wall-end-slow2-*.txt): 24 green, 4 red.
Each red file was run again on the same tree with src/walk/state.ts as main 0b1baf1ec has it (the one file put
back for the run, never committed; logs wall-end-slow2-mainwalk-*.txt): all four green. So these are the wall
end's. I edit none of them.

| file and line | what the line holds | what the wall end gives |
|---|---|---|
| src/scenes/escape/gap.test.ts 161 | without the round door's steering side, from 0.08 m beside the gap's line, he stands (`through` false) | he goes through |
| src/scenes/escape/gap.test.ts 212 | term 3, `units.escape.build.gapSteerInM` at 0: "a person who holds W stands where he stood" (`through` false) | he goes through |
| src/scenes/escape/gap-angles.test.ts 252 | the broken copy "the side alone everywhere": off straight toward the door's side he stands beside the gap | he goes through |
| src/scenes/landing/boat-way.test.ts 112 | the broken copy with the glide's floor as wide as the way: a person who holds W stays on the boat | he comes to the dock |
| src/scenes/escape/gap-sideways.test.ts 180 | at 90 degrees to the way each walk that stands is of kind A, B or C | eleven walks at -90 degrees, from 0.20 to 2.20 m beside and 0.75 m inside, stand at -0.03 to -0.05 m beside, 0.65 m inside, of none of the three kinds |

Four of the five are lines that say he stands where a mend of the scene is taken away: the wall end frees him
there as well, so those broken copies no longer break. The fifth is a place of standing the case does not know.
NOT MEASURED: where those eleven ended on main (through, or one of the three kinds).

Green on dc643ec1c: src/scenes/escape made, escape, slow, gap-leads, site-config; src/scenes/heart/held;
tests/core ending, whole-take-draws; tests/scenes near-held, hands-on; src/scenes/causeway/sample fallen, head;
src/hands arm, messages, far-words, order; tests/hands/route-hands; tests/creatures spider, alligator-judged,
world, alligator-gives-way, spider-late, spider-mercy-person, whole-take.

NOT RUN on this branch: the slow files that draw a page (tests/core page, site, hint-session-emulator;
tests/hands *.mjs; tests/tools *.mjs; tests/creatures/live-page).

## Added 5:06 AM MT, Dec 12: main fb5b11846 merged in; the follower's take on the merged head (MEASURED)

Head 649a6f9282de087679669a0568e6f34cf6935307 (a merge, not a rebase; pushed). src/walk/person-coarse.test.ts
alone on it, 4:40 to 4:45 AM MT, Dec 12: rc 0, 1 file, 5 passed. Line 99 holds as main pins it (batch 175, lines
37 to 40 of the file): 41,158 ticks; inputs b8a368bc4328c5fa91ca1eb94732bf3aa644f7f171390689cdde8a17a6529a42;
calls f60dd14efed2ae956ef66439e82135b13cd6b75184270f5f9c44e395bd82051f; stood
13e9fa01ad4788db60fca01fce39446834854593a62778272126e78599e1110f. The wall end leaves the follower's take as
pinned. Raw: red-green/wall-end/wall-end-person-coarse-649a6f928.txt.

NOT RUN on 649a6f928: the quick list whole, the other slow files, the page file. The five standing lines above
still wait on the lead's ruling; no hand-in before it.

## Added 6:09 AM MT, Dec 12: the fifth line mended (the step behind a wall's end), main 71d40e9cc merged in

By the deputy's note n4472 point 1: the fifth line is a fault of the wall end and is mended first, with a case.

Head 03fd4764727a04d9386470aadcd0f5c5bbf41a03 (pushed): eb497450a the cases, 495939b0a the mend, then the merge
of main 71d40e9ccf1daebe74eea698f433e5c6baa55e41 (batches 176 to 179; a merge, not a rebase). Files changed by the
two commits: src/walk/wall-end.test.ts (two cases added, none edited), src/walk/state.ts. No solid moved, no
number of config or layout changed, no standing case edited.

THE FAULT (MEASURED by a scratch probe on 649a6f928, in metres beside the gap's line and inside the round door):
the ground solid "Left wall" spans beside -0.6 to 0.0 and inside 0.85 to 12.85, so its end stands at 0.85 inside.
"gate.door-jamb-left" spans beside -0.75 to -0.25 and inside -0.75 to 0.85: its face stands 0.25 m back behind the
wall's end. On the line 0.75 m inside, walking at -90 degrees, he meets the wall's end corner at (0, 0.85). On
main he stood there, about 0.17 m beside (kind A of the case). With the wall end he turned round that corner into
the step before the jamb, which is 0.25 m deep where his body is 0.4 m wide, and stood at -0.034 beside, 0.647
inside: a place of standing the case does not know.

THE MEND: roundEnd gives its part only where a body has room behind the end. Two points are asked: where he would
come before the box's next side (as far from the corner as he is now, no nearer than half his body), and half a
body on along that side. If a stop at his height stands nearer than half his body to either, there is no way
round and he stands as he did before the wall end. The floor is not asked at those points.

A FIRST FORM THAT FAILED (MEASURED, kept as a log): asking the floor too at those two points left two of the
scan's 61 red, crossing at headings 210 and 215, at "boardwalk.loose-plank-standing-on-end-at-the-break": there
the way round climbs by steps, and the floor a step further on is above what he can step to from where he stands.
Raw: red-green/wall-end/wall-end-setback-try1-floor-asked.txt.

THE CASES (src/walk/wall-end.test.ts, "a wall set back behind the end of a wall", their own two walls):
1. set back 0.25 m: he stands before the corner on his line, as he did. RED on the wall end before the mend
   (he went 0.052 m to the side: line 131), green after.
2. set back 0.45 m, wider than his body: he still comes round the end and stands before the wall behind. Green
   before and after: it holds the mend from closing every step.
Raw: red-green/wall-end/wall-end-setback-red.txt (rc 1, 1 failed, 6 passed, on the head's walk with the new
cases), wall-end-setback-green.txt (the working tree before the commit, the seven files: both new cases green;
its rc is 1 by the three standing lines of the table below).

THE FIVE LINES AFTER THE MEND (MEASURED on 03fd47647, raw red-green/wall-end/wall-end-five-lines-03fd47647.txt,
7 files, 93 passed, 3 failed):

| Line | Before the mend | After |
|---|---|---|
| src/scenes/escape/gap-sideways.test.ts 180 | red | GREEN, unedited |
| src/scenes/escape/gap-angles.test.ts 252 | red | GREEN, unedited |
| src/scenes/escape/gap.test.ts 161 | red | red, as before: the lead's to rule |
| src/scenes/escape/gap.test.ts 212 | red | red, as before: the lead's to rule |
| src/scenes/landing/boat-way.test.ts 112 | red | red, as before: the lead's to rule |

So three lines are left for the ruling, not four. The scan's 61 wall ends are all still left one second on
(src/walk/wall-end-scan.test.ts 63 passed), and src/scenes/flooded/throat.test.ts (ask 72) is green.
NOT MEASURED after the mend: where the eleven walks stand, by probe; the case at line 180 says each is of kind A,
B or C.

ON THE MERGED HEAD (MEASURED):
- src/walk/person-coarse.test.ts alone: rc 0, 1 file, 5 passed. Line 99 holds as pinned (lines 37 to 40 of the
  file): 41,158 ticks; inputs b8a368bc4328c5fa91ca1eb94732bf3aa644f7f171390689cdde8a17a6529a42; calls
  f60dd14efed2ae956ef66439e82135b13cd6b75184270f5f9c44e395bd82051f; stood
  13e9fa01ad4788db60fca01fce39446834854593a62778272126e78599e1110f. Raw: wall-end-person-coarse-03fd47647.txt.
- The quick list whole: rc 0, 331 files passed, 3,318 passed, 1 expected fail, 2 skipped. Raw:
  wall-end-quick-03fd47647.txt.

NOT RUN on 03fd47647: walk's other slow files, the other slow files named above, the page file, the 720-walk
comparison. The branch joins no trial until the lead rules on the three lines.

## Added 6:46 AM MT, Dec 12: ask 72, the line the broken copy fails, named and a second one added; walk's slow files

By the lead's word in the deputy's note n4489: "a broken copy that fails no line guards nothing; engine names or
adds the line that fails, and I read that commit before any trial."

Head 6d2f08b4270f37c5878aa9dbcef5f60c1c20f465 (pushed), one commit by itself on 03fd47647, a test file alone:
src/scenes/flooded/throat.test.ts, three lines added (150 to 152), none edited.

THE LINE NAMED: line 146 of the whole room's case, "the keys that free him are A, A, A exactly", added by
dc643ec1c. The room without the side gives D, A, A and fails it. It rests on one heading of three (275), where A
moves him 6 mm and D frees him.

THE LINE ADDED (152): in the whole room he does not stand in the throat: at each heading one of the throat's two
corners is further from him than half a body and 0.01 m (0.21 m). MEASURED: with the side the further corner is
0.33 to 0.39 m off; without the side 0.203 m at each heading, within reach of both, so the room without the side
fails the line at all three headings. It rests on no key. It holds with main's walk too (MEASURED with
src/walk/state.ts of main 71d40e9cc in the working tree: the whole room's case green, he stands in the same
places with the side and without it), so it guards the side whether or not the wall end lands.

SHOWN RED ON PURPOSE by scratch copies never committed (the whole room's case walked in the room without the
side): red-green/wall-end/wall-end-throat2-red-on-purpose.txt fails line 146; with line 146 left out,
wall-end-throat2-red-on-purpose-b.txt fails line 152 ("expected 0.2032 to be greater than 0.21"). Green:
wall-end-throat2-green.txt, 5 passed.

ON THE HEAD 6d2f08b42 (MEASURED): the quick list whole, rc 0, 331 files, 3,318 passed, 1 expected fail, 2 skipped
(wall-end-quick-6d2f08b42.txt). Person-coarse was run alone on 03fd47647 (above); the commit after it changes one
test file of the flooded room and nothing the follower reads.

WALK'S 14 SLOW FILES ON 03fd47647 (MEASURED, each alone, all rc 0, 243 passed together; logs
red-green/wall-end/wall-end-slow3-*.txt): src/walk behind 10, boats 14, escapelists 11, loglists 9, pass 7,
person-route-keys 5, person 8, rings 8, scatter 11, setbacklists 4, walk 12; src/scenes/logrun/walk 5;
src/perform person 5, whole 134.

STILL RED, the lead's to rule, not the engine's to change: gap.test.ts 161 and 212, boat-way.test.ts 112.
NOT RUN on this head: the other slow files, the page file, the 720-walk comparison.

## The wall end on main of today (written 8:20 AM MT, Dec 12)

MEASURED. Two merges, no rebase, nothing else changed: 8aa96fa48fd6813792faa13529db54c1d306bfdf (main d8275c992 into
6d2f08b42) and on it 906f67ffcb83515e4407b879b5657ab07d51849f (main 1b9ffa497, the first publish head). Against main
the branch differs in five files: src/walk/state.ts, src/walk/wall-end.test.ts, src/walk/wall-end-scan.test.ts,
src/scenes/flooded/throat.test.ts, tests/QUICK-SET.txt.

| head | tsc | throat file | person-coarse alone | quick list whole |
|---|---|---|---|---|
| 8aa96fa48 | rc 0 | rc 0, 5 passed | rc 0, 5 passed | rc 0, 333 files, 3,340 passed, 1 expected fail, 2 skipped |
| 906f67ffc | rc 0 | rc 0, 5 passed | rc 0, 5 passed | rc 0, 334 files, 3,345 passed, 1 expected fail, 2 skipped |

Person-coarse on both: the take did not move; the file's pins (lines 37 to 40) stand untouched: 41,158 ticks, inputs
b8a368bc4328c5fa91ca1eb94732bf3aa644f7f171390689cdde8a17a6529a42, calls
f60dd14efed2ae956ef66439e82135b13cd6b75184270f5f9c44e395bd82051f, stood
13e9fa01ad4788db60fca01fce39446834854593a62778272126e78599e1110f.

The lead's one thing of 7:31 AM (that the broken copy holds the opposite): it stood already, line 159 of
src/scenes/flooded/throat.test.ts on these heads, from b6b8bbd7f. Nothing was added.

NOT RUN on these heads: the slow files, the page file. Logs: red-green/wall-end/wall-end-*-8aa96fa48.txt and
wall-end-*-merge2.txt.
