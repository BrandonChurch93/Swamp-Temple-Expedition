# n4563: the 37 ticks of the 236 that were not read

Written 9:05 AM MT, Dec 12, by the walk builder. MEASURED on this machine from the two takes, main 1b9ffa497 and the head c82a2f2f2 (agent/walk-heart-cut), each performed anew in its own tree, unless a line says READ or NOT READ. Nothing was built or changed; no commit; the branch is at c82a2f2f2. Nothing here is marked built.

How it was read: two probes, never committed, kept as out/work/scratch/zz-scratch-n4563.test.ts.txt and zz-scratch-n4563b.test.ts.txt on the walk builder's machine. The first writes, tick by tick, the table's state row, what each hand holds, where the table has each tool, and every event the world answers. The second wraps, in the probe's own file alone, three of the performer's calls (each draw of a seeded stream, each wait, each reach) and writes them with their ticks. No file of the tree was changed for it.

## (a) The +39

Between his going on (main 32,627, head 32,826: +199) and escape.altar:run (34,545 and 34,783: +238) he does nothing on the head that he does not do on main. After the stroke the performer's calls are the same on both, call for call, in the same order: the same waits, the same reaches of the same hand, the same draws of the same streams. What differs is how long some of them last.

The stroke on the head (ticks 32,626 to 32,825) is: one look (src/perform/route.ts 52, lookAt: one draw of perform/look, a wait of 62 ticks), a reach of the main hand up (37 ticks), the stroke (20), a wait, the reach back to rest (38). It takes 1 draw of perform/look, 11 of perform/reach/main and 13 of perform/tool. Main makes none of these. No other stream is drawn more or less after the cut: perform/around 16 and 16, perform/reach/other 16 and 16, perform/stay 4 and 4, perform/stow 2 and 2, perform/take 2 and 2, perform/hold 1 and 1. perform/tool is not drawn again in either take.

READ: src/perform/performer.ts 184 to 186: a stream by name for each kind of draw. So every later look draws the value main's next look drew, and every later reach of the main hand draws 11 values on.
MEASURED: the ten values of perform/look after the cut, main: 0.488775 0.161135 0.008181 0.313135 0.959057 0.180060 0.120047 0.250913 0.979853 0.792435; head, after the one the stroke's look took (0.488775): 0.161135 0.008181 0.313135 0.959057 0.180060 0.120047 0.250913 0.979853 0.792435 0.606291.

The ledger, each a wait or a reach that both takes make (ticks on main, on the head, the difference, the shift after it):

| what | main | head | diff | shift after |
|---|---|---|---|---|
| going on, walking to the idol (31 ticks), the lantern taken and held up | | | 0 | +199 |
| look 1 (perform/look) and the wait after it, together | 135 + 94 = 229 | 102 + 127 = 229 | 0 | +199 |
| look 2 | 79 | 67 | -12 | +187 |
| look 3 | 87 | 118 | +31 | +218 |
| look 4 | 90 | 141 | +51 | +269 |
| look 5 | 183 | 104 | -79 | +190 |
| look 6 | 80 | 75 | -5 | +185 |
| look 7 | 98 | 111 | +13 | +198 |
| look 8 | 86 | 142 | +56 | +254 |
| look 9 | 185 | 166 | -19 | +235 |
| the lantern put away (reaches of the other hand) | | | 0 | +235 |
| the main hand's reach to put the blade away (perform/reach/main) | 41 | 51 | +10 | +245 |
| look 10, before the idol (perform/look) | 64 | 57 | -7 | +238 |
| the main hand's reach to the idol (perform/reach/main) | 84 | 72 | -12 | +226 |
| the main hand's reach lifting it (perform/reach/main) | 60 | 69 | +9 | +235 |
| the run from the idol to escape.altar:run | 163 | 166 | +3 | +238 |

+36 in the looks with the lantern up (looks 2 to 9), +10 -7 -12 +9 = 0 in the putting away and the taking, +3 in the first run: +39. The looks and the reaches are the stroke's draws and nothing else. The +3 of the run: NOT READ to its end (see (b)).

The stands, by the inputs (no move asked): at the idol, feet at -0.10, -1.00, -46.00 in both, 1,468 ticks on main (32,658 to 34,125) and 1,514 on the head (32,857 to 34,370); one tick of a move asked; there again 256 (34,127 to 34,382) and 246 (34,372 to 34,617); on the boat 1,102 and 1,102.

This is not the hands' slot: it is the performer's own seeded streams. Whether that is "the hands' slot work they leave" is the lead's to say; the lines above are what was measured.

## (b) The -1 in the escape and the -1 in the tail

The escape, state row by state row (the tick each is entered on main and on the head, and the ticks of the leg before it):

| entered | main | head | shift | leg main | leg head |
|---|---|---|---|---|---|
| escape.heart (escape.altar:run) | 34,545 | 34,783 | +238 | | |
| escape.farDoor (escape.heart:run) | 35,072 | 35,311 | +239 | 527 | 528 |
| escape.flooded | 35,073 | 35,312 | +239 | 1 | 1 |
| escape.stairTop (escape.flooded:run) | 36,069 | 36,305 | +236 | 996 | 993 |
| escape.roots | 36,085 | 36,321 | +236 | 16 | 16 |
| escape.hallDoor (escape.roots:run) | 37,260 | 37,496 | +236 | 1,175 | 1,175 |
| escape.logrun | 37,261 | 37,497 | +236 | 1 | 1 |
| escape.forecourt (the log run's gap) | 38,671 | 38,908 | +237 | 1,410 | 1,411 |
| escape.flight | 38,825 | 39,062 | +237 | 154 | 154 |
| escape.boat | 39,918 | 40,155 | +237 | 1,093 | 1,093 |
| escape.away (the look back) | 40,499 | 40,736 | +237 | 581 | 581 |

The -1 in the escape is three legs he runs: the heart +1, the flooded hall -3, the log run +1. No act and no event is dropped (see (c)). These legs are not timers: each ends where he arrives. READ: src/perform/performer.ts 707 and 723 with src/perform/motion.ts 40 to 44: on a way his wander and his pace are slow waves of the take's own seconds, so a run begun 238 ticks later meets them at another place in the wave. NOT MEASURED that this alone makes the +3, +1, -3, +1; not a rounding of a timer.

The -1 in the tail is one tick, the last of main's take, and it is a rule of his, READ at src/perform/whole.ts 4130 to 4131: "A whole take ends on an even count of ticks: where it would be odd, he holds still one tick more." MEASURED: the world's last cue, E16, comes at tick 41,157 on main and 41,394 on the head (+237); E15 at 40,956 and 41,193 (+237). After the look back he waits 360 ticks and rides on 298 ticks in both takes, to E16. Main's count is then odd, 41,157, and he holds one tick more: 41,158. The head's is even, 41,394: none. No act and no event goes with it.

## (c) After the heart, apart from the shift

- The state rows: 12 after heart.freed, the same in the same order (the table above), the same thing in each hand in each: the idol in the main hand, nothing in the other, from heart.freed:take:idol to the end.
- At the idol, in the same order in both: the blade in the main hand alone; the blade and the lantern; the blade alone; both hands empty; the idol in the main hand.
- Table events from tick 32,552 to the end: 46 on main, 46 on the head, the same in the same order.
- Cues: 129 and 129, the same cues from the same sources. One sits elsewhere in the order: the step cue F11 at tick 32,612 in both comes after the cut on main (32,590) and before it on the head (32,738).
- Touches: 13 and 13, NOT the same. Main: 12 of hands.swing and one of hands.light (32,756). The head: 13 of hands.swing and none of hands.light. They fall in the looks with the lantern up, at other ticks in each take (main 33,347 to 33,923; the head 33,609 to 34,100). No table event comes of any of them (the 46 are the same). What a touch of hands.swing or hands.light is, in the hands' code: NOT READ by walk; it is the hands' to say.
- Shifts of the table events and cues after the cut itself (the cut +148): 199, 226, 235, 236, 237, 238, 239, 240 and 245, no other.

## (d) 239 and 238, squared

238 = 199 + 39 is the shift at escape.altar:run (34,545 and 34,783). 239 is the shift at escape.heart:run (35,072 and 35,311), one leg later: the run through the heart takes 528 ticks for 527. My "+226 to +239" was the range of the eight events I listed, not of all: over all table events and cues after the cut the largest shift is +245, at the blade's putting away (34,106 and 34,351), and in the escape +240 (two step cues, 34,930 and 36,311 on main, and one hand through water, 35,671).

## What is not read

- Why the first run takes 166 ticks for 163 and the three legs of the escape +1, -3, +1: the code that could do it is READ, that it does is NOT MEASURED.
- What the touches hands.swing and hands.light are, and why the head has one swing touch more and no light touch.
- (e), slot.ts: the hands'.
