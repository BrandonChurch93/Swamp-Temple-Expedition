# n4442 and n4447: what batch 167 did to the performer's take, and the 11 added cases

Walk builder to the deputy; written 3:40 AM MT, Dec 12. Every figure carries its kind:
MEASURED (a run on this machine), DERIVED (reckoned from measured figures), READ (from the code or a file, not run).
Nothing here is marked built or complete. No test was edited for these runs and no mend of mine stood in the tree:
each take below was made in a detached checkout of the named commit, with a scratch probe copied in and moved out again.

## 1. Which of batch 167's two files moves the take (n4442, point 3, first line)

One run each, MEASURED:

| tree | take, inputs |
|---|---|
| batch 166, ee10cfc7d | 41,152 |
| batch 167, main 0b1baf1ec | 41,158 |
| 0b1baf1ec with src/creatures/spider/bend.json turned back to ee10cfc7d | 41,158; every tick's line equal to main's |
| 0b1baf1ec with config/showcase.json turned back to ee10cfc7d | 41,152; every tick's line equal to batch 166's |

So config/showcase.json moves the take; src/creatures/spider/bend.json does not.
READ: batch 167 changes three numbers there, all of the spider's rear: rearPitchDegrees 55 to 35,
rearLiftM 0.34 to 0.3, rearFeetM [[1.55, 0.8, -2.1], [1.1, -0.35, -0.55]] to [[1.7, 1.6, -1.3], [0.5, -0.4, -1.0]]
(and the three notes beside them). NOT MEASURED: which of the three numbers; NOT READ: where the performer's code
takes them up (src/perform is not mine).

## 2. The first tick where main's take leaves batch 166's, and where he stands (point 3, second line)

MEASURED: the first input that differs is tick 21,863. Ticks 1 to 21,862 are equal input for input.
At 21,862 the table goes roots.cutWebs to roots.rears (act roots.cutWebs:back): the spider rears.
At 21,863 he stands in the root hall, feet [0.028, 0.000, -17.576] in both takes, stepping back from the spider
(move forward -0.83607). The difference in that input is of the smallest kind: move right -0.01634 on batch 166,
-0.01635 on batch 167. NOT MEASURED: whether the poses of head and hands in that input differ too (the probe kept
a short sum of each input, the feet, the move, the turn and the grips).
From 21,863 to 28,980, 7,102 of the 7,118 inputs differ, yet every answer of the world stands at the same tick.

## 3. What the six ticks are (point 3, third line)

MEASURED, by laying every answer of the world in the two takes side by side (same answers, same order; batch 167 has
one more touch of the light, hands.light at 32,756):

| where | batch 166 | batch 167 | gap after |
|---|---|---|---|
| all answers through the spider (rears 21,862; hits 22,557, 22,888, 23,218, 23,546; fallen 23,546) and on to the side room | same | same | 0 |
| sideroom.cell:read:journal, the journal read | 28,980 | 28,981 | +1 |
| sideroom.read:walk back, into flooded.open | 31,192 | 31,192 | 0 |
| flooded.open:walk, into heart.chamber | 31,606 | 31,594 | -12 |
| heart.chamber:walk, at the altar | 32,547 | 32,551 | +4 |
| heart.altar:cut:roots, the heart freed | 32,586 | 32,590 | +4 |
| lantern in hand / stowed, machete stowed | 32,702 / 34,016 / 34,102 | 32,706 / 34,020 / 34,106 | +4 |
| heart.freed:take:idol, the escape begins | 34,272 | 34,276 | +4 |
| escape.altar:run, escape.heart:run, escape.farDoor:run | 34,541; 35,068; 35,069 | 34,545; 35,072; 35,073 | +4 |
| escape.flooded:run, at the stair top | 36,064 | 36,069 | +5 |
| escape.stairTop, roots, hallDoor, logrun, forecourt | 36,080; 37,255; 37,256; 38,666; 38,820 | 36,085; 37,260; 37,261; 38,671; 38,825 | +5 |
| escape.flight:board:boat | 39,913 | 39,918 | +5 |
| escape.boat:look back, escape.away | 40,494 | 40,499 | +5 |
| the take's end | 41,152 | 41,158 | +6 |

DERIVED, the six as a sum: +1 at the journal, given back on the walk back to the flooded hall (-1); 12 fewer across
the flooded hall to the heart chamber; 16 more across the chamber to the altar; 1 more through the flooded hall on the
way out; 1 more after the look back from the boat (658 ticks to the end, then 659). +1 -1 -12 +16 +1 +1 = 6.
Hand touches between the heart and the idol wobble about the +4 (hands.swing at 33,344 / 33,636 / 33,879 / 33,926 on
batch 166 stand 3, 4, 8 and -4 ticks off on batch 167).
NOT READ: why the performer walks those stretches faster or slower.

## 4. Whether the take of batch 167 still ends as before (n4442, point 4)

MEASURED: it ends in the same state, escape.away, by the same act (escape.boat:look back), idol in hand, machete and
lantern riding. Last place [6.221, -1.100, 50.243] on batch 166 and [6.229, -1.100, 50.263] on batch 167:
0.022 m apart (DERIVED). The spider: rears, is lit, takes its four hits and falls at the same ticks to the tick.
The heart is freed by the same act, a stroke, 4 ticks later (32,590 for 32,586).
I do not know which beats of sound or film are meant by "at their beats"; the ticks are above.

## 5. Every standing case and judged view that names a tick after 21,863 (point 3, fourth line)

READ, from main 0b1baf1ec: every line under src, tests, config and tools (reports left out) that has the word tick and
a number from 21,000 to 41,999 (30 lines, raw list out/work/scratch/n4442-ticks-named-raw.txt), then every file that
pins a sha256.

Needs a new number, because it pins the take itself:
1. src/walk/person-coarse.test.ts, lines 37 to 40 (the case at line 99): ticks 41152 and the three sums. MEASURED red
   on main 0b1baf1ec: 41,158, inputs b8a368bc4328c5fa91ca1eb94732bf3aa644f7f171390689cdde8a17a6529a42,
   calls f60dd14efed2ae956ef66439e82135b13cd6b75184270f5f9c44e395bd82051f,
   stood 13e9fa01ad4788db60fca01fce39446834854593a62778272126e78599e1110f.
2. tools/kept-take.json, lines 4 and 5: "ticks": 41152 and the take's sha256 620e0983.... Its own words: "The world's
   line of the five fails where the take a batch makes differs from this file. A head that means to move the take
   writes this file again in its own commit (npm run take -- --file <take> --write) and says why in the message."
   Batch 167 did not write it again. It lies under tools/, not mine; NOT MEASURED: the world's line of the five on main.

Names a tick of that range and needs no new number (READ):
3. config/showcase.json 1237 (and the state of its pair at 1222), the escape's judged views: the state is the preset
   `escape` at tick 900 with no inputs; the note beside it tells that the escape began at tick 32413 in a take of
   Dec 4 (33123 in the one before). The view is not drawn from the take. Every "tick" key of a view in the file is 900
   or less; no judged view is drawn at a tick of the take.
4. config/showcase.json 2301: a note (the alligators of the escape "from the walker's eyes at tick 38120"), a take of Dec 4.
5. src/perform/whole.test.ts 1299, 1303, 1304, 1409, 1410, 1425, 2805: comments over cases, naming ticks of takes of
   Dec 7 and 8 (33,300; 33,905 to 33,980; 33,940; 34,090 to 34,130; 34,100; 34,031 to 34,315; 29,180). The cases
   themselves test the take that is made, by what happens in it, not by tick.
6. src/perform/whole.ts 530, 1048, 1853, 2630, 3604, 3676; src/perform/route.ts 61, 123; src/perform/stay.ts 6;
   src/perform/perform.test.ts 276, 308: comments, ticks of older takes.
7. src/scenes/escape/sinking.test.ts 235: a comment (ticks 38,160 and 38,520 of a take of Dec 4).
8. src/core/particles.test.ts 57: 41152 stands in a list of ticks at which a torrent's count is asked; it is not read
   from the take.
9. Not ticks of the take: tests/creatures/spider-mercy.test.ts 27 (its own 40000), tests/creatures/fish.test.ts 249
   (40000), src/scenes/escape/torrents.test.ts 62 (36000). Not ticks at all: config/look.json 274 and 3371 (pixels),
   src/creatures/spider/model.json 2 (hairs).

Files that pin a sha256 and are not of the take (READ by name only): src/core/letters.test.ts,
tests/core/desktop-return.test.ts, tests/core/frame-list.test.ts, tests/sound/allow-list.test.mjs,
tests/sound/texts.test.mjs, tests/tools/frame-list.test.mjs, tests/tools/record.test.mjs, and five data files
(config/showcase.json, src/creatures/alligator/body.json and sheets.json, src/creatures/spider/body.json, src/hands/model.json).

NOT MEASURED by me on main 0b1baf1ec: whether the slow files that make the whole take and test it by what happens
(src/perform/whole.test.ts 603 s, tests/creatures/whole-take.test.ts 276 s, tests/core/whole-take-draws.test.ts and
the rest of tests/SLOW-SET.txt) still hold with the take of batch 167; they are 43 files of 3,574 s by the list's own
seconds and I did not start them on the word "light". NOT LOOKED AT: frames or pictures kept under out/ by others.

## 6. The 11 added cases, by name, and what of ASK 70's term 6 each holds (n4447, point 3)

tests/walk/carried-tool-step-stair-run-turn.test.ts, commit 7558decfa9b36f9a03492ada919b68e05b34d6e2 (pushed, head of
agent/walk-heart-cut). MEASURED: 11 of 11 hold with the mend; on main 927cb45db's code 10 are red, the given case holds.

| # | the case's name | holds of term 6 |
|---|---|---|
| 1 | is given the three acts as the table has them, a snap turn in the config, and a step and a stair that a walker can step | the ground the others stand on |
| 2 | the vine curtain: runs at it count no swing and cut nothing; strokes from that place cut | run fails at the curtain; a stroke cuts it |
| 3 | the vine curtain: snap turns of the rig before it count no swing and cut nothing; strokes from that place cut | snap turn fails at the curtain; a stroke cuts it |
| 4 | the vine curtain: the step of a floor under him as he comes to it counts no swing and cuts nothing; strokes from that place cut | step fails at the curtain; a stroke cuts it |
| 5 | the vine curtain: a stair under him as he comes to it counts no swing and cuts nothing; strokes from that place cut | stairs fail at the curtain; a stroke cuts it |
| 6 | the webs: runs at them cut nothing; a stroke from that place cuts | run fails at the webs; a stroke cuts them |
| 7 | the webs: snap turns of the rig before them cut nothing; a stroke from that place cuts | snap turn fails at the webs; a stroke cuts them |
| 8 | the webs: the step of a floor under him as he comes to them cuts nothing; a stroke from that place cuts | step fails at the webs; a stroke cuts them |
| 9 | the webs: a stair under him as he comes to them cuts nothing; a stroke from that place cuts | stairs fail at the webs; a stroke cuts them |
| 10 | the heart: runs at the altar do not free it; a stroke from that place does | more than the term asks (run at the heart); a stroke cuts it |
| 11 | the heart: snap turns of the rig at the altar do not free it; a stroke from that place does | more than the term asks (snap turn at the heart); a stroke cuts it |

"Walking must not free the heart" is held by a standing case of the first file, not edited:
tests/walk/carried-tool-cuts-nothing.test.ts, "the heart: W alone over the stairs and the floor's step, then at rest,
then a turn of the rig each way cut nothing; a stroke from that place cuts".
The step (0.06 m) and the stair (0.2 m) at the curtain and the webs stand on a copy of the world with one more floor
laid before his standing place, since the layout is flat there (the practice of src/walk/edges.test.ts): they prove the
rule on a floor that rises, not on a floor the layout has there.

## 7. What stands on this machine only, unpushed, until the lead rules (n4442 point 2, n4447 point 1)

- f6ba3d9fca01611b38ec98102dc55ffab9b4a2cf on my local agent/walk-heart-cut: the four values of AS_HE_WAS, nothing else.
- trial/walk-carries-both a91ee620a0f2d4d52c16b3e9abf3bd4de1b27ff5: 7558decfa with agent/core-wall-end e50ab2112 merged.
- MEASURED there: with batch 167 and my mend the follower gives 41,394 ticks, inputs
  a2103fc3ecbb6c3f38319eea358da1734bd8ec721d0ea6935a6db01bc01439bb, calls
  43e1249273814ca987003ca4ce46b88537d6f6ef81fe8909f9fe745c7607b319, stood
  ccf626c164da21f554ae81b053da2d0fdf054b15f4b14603ac37766250cb2d37: two runs with the wall end, one without, all equal.
- MEASURED on f6ba3d9fc: tsc rc 0 (on 7558decfa's tree); the quick list whole, 327 of 327 files, 3,245 held,
  1 expected fail, 2 skipped, of 3,248, 338 s. The slow list was not run on it.
- The comment over AS_HE_WAS (lines 33 to 34) names main e7569ee2e as the tree of the numbers; with any new numbers
  it no longer says true. Not changed; it waits on a word.

## 8. Held ready from n4429, measured before the ruling (the mend's take beside main's)

These were measured on main 927cb45db and on the merged tree and will want taking again on whatever tree the lead rules.
- Term 4. On main 927cb45db against the mend 55863b2e7: takes of 41,152 and 41,390 inputs; the first input that
  differs is 32,627 (main asks his feet forward to the idol, having freed the heart by carrying at 32,586; the mended
  take stands and strikes); heart freed 32,586 and 32,734 (+148); escape.heart 34,541 and 34,779 (+238).
  The other 90, taken on the merged tree (main 0b1baf1ec's code against 8d4c420f0, 41,158 and 41,394 inputs, every
  tick 4 later): +51 standing after the stroke before he moves to the idol (88 ticks for 37), +36 to the lantern's
  stowing, +10 to the machete's stowing, -19 to the taking of the idol, +12 to the first run of the escape.
  NOT READ: why, in the performer's code.
- Spider, src/creatures/spider/system.ts 191 (READ, not measured in play): it sets the blade's move in the world against
  hitSwingMps 2 m/s within hitReachM 1.3 m, so while the spider stands open a run (2.6 m/s), a step or a snap turn with
  the blade in reach can count as a hit with no stroke; walking at 1.3 m/s alone does not reach 2 m/s. Nothing built.

## 9. Probes and logs (this machine)

- the probe: out/work/scratch/zz-scratch-b167.test.ts.txt
- the world's answers of the four takes: out/work/scratch/n4442-b167-{b166,main,bendback,showback}-ev.txt
- tick by tick (3.4 MB each, not copied): /tmp/coarse/b167-{b166,main,bendback,showback}-ticks.txt
- person-coarse runs: out/work/scratch/n4429-pc-{main-0b1baf1ec,both-1,both-2,mine-1}.txt
- quick list on f6ba3d9fc: out/work/scratch/n4429-quick-f6ba3d9fc.txt
