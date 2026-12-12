# The line of the order (note n4271, point 1): the mend, written 9:06 PM MT, Dec 11, 2026

Branch `agent/scenes-far-order-state`, head 1462880044245b77309ad706b823e3a5861dee93, one commit on main 1b125ef1ca804380a289b3843fae7ceb5c48f118. Not merged.

**Waits for the lead's ruling:** `src/scenes/roots/lit.test.ts` line 165, the case "goes down with the hall, as its things do". It is not changed and passes. With the mend it proves a draw that no walk reaches: the line is drawn in the state the murals are lit in, and the hall goes down in a later state. Whether the case stays as it is, is the lead's.

## What changed (MEASURED by git diff --stat: 2 files, +53/-3)
- `src/scenes/roots/draw.ts` +18/-3: the line is drawn when the mark `lit` is in the hall's slot AND the walker is in a state of the table that the lighting of the murals starts from. The states are read from the table (the rows of the hall's one act that takes nothing away); no state is named in the code.
- `src/scenes/roots/lit.test.ts` +35/-0, additions only: one new describe at the end, three cases.

## Why the letters drew before (MEASURED, n4271-words.py on the report branch under records/n4228)
The mark `lit` is kept for the rest of the walk. The stills S07, S08 and S13 share one camera, in this hall, 1 m from the stop at the murals. The start of the line stood inside that picture at 0.743 of the width, 0.947 of the height; its middle and end outside.

## Measured before and after, by code
- Before (red-lit.log, the new cases on the old draw): 2 failed, 9 passed of 11. The two reds are the intended ones: the line was drawn in every state with the mark, and in the lists of the presets of the spider's and the escape's stills.
- After (green-lit.log): 11 passed of 11. In the lists of both presets the mark is there and no words thing is drawn; of all states of the table the line is drawn in one.
- No picture was drawn: a film still takes about 41 minutes here and the built site of the scratch tree is from an older head. A trial draw of escape.test on this head can follow on the deputy's word. STATED, not measured: that the letters are gone from the picture itself.

## Guards (MEASURED, logs beside this file)
- tsc --noEmit: rc 0, no line.
- The quick list whole (quick-1.log): 313 files passed of 313; 3090 passed, 1 expected fail, 2 skipped of 3093; 335.75 s; wrote 1 MB.
- Slow guards, one run, one worker (slow-1.log): 5 files, 120 passed of 120, 279.33 s: tests/core/whole-take-draws.test.ts 3; src/scenes/escape/escape.test.ts 68; tests/creatures/spider.test.ts 31; src/scenes/logrun/walk.test.ts 5; tests/hands/route-hands.test.ts 13.
- Named, not run: tests/core/page.test.mjs (1181 s, needs a built site; whether this machine can run it: UNKNOWN); src/perform/whole.test.ts (603 s; MEASURED by rg: no use of a draw in it, in src/perform/take.ts or in src/perform/perform-node.ts).

## What stays owed
The stand-in itself (the order told by the murals, with no words) stays owed in the round of the hall of roots.
