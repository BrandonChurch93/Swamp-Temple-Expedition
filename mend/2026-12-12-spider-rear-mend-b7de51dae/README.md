# The measure of the mend: agent/creatures-spider-rear-mend b7de51dae (notes n4634, n4642)

Written 3:18 PM MT, Dec 12, 2026, by /root/tools_builder, in the main clone (a whole tree). Every figure here is
MEASURED on this machine unless it says otherwise. Each step ran alone, one after the other; both disks were read
each second from outside the step (least: work 994 MB, memory 2,737 MB). No sound test was run.

THE BRANCH: cut from main 8f77a8ff6e78805de4325f560918f555af3e98d4, one commit,
b7de51daef72358b6b54e184644e9bf720306aaf. One row of config/showcase.json:
creatures.spider.build.rearStandRadiusM [2.0, 1.85] to [1.8, 1.85]. The row's note names no number and is as it
was. node tools/parts.mjs: rc 0, parts/PARTS.json unchanged. No test, limit or case is touched.

## measure/ (on b7de51dae, clean)

| step | command | rc | result |
|---|---|---|---|
| 1-tsc | npx tsc --noEmit -p . | 0 | no line of output |
| 2-spider-rear-feet | npx vitest run tests/creatures/spider-rear-feet.test.ts | 0 | 3 passed (3) |
| 3-spider-* (14 files) | npx vitest run <the file>, each alone | 0 each | 81 passed (81) in all |
| 4-whole | npx vitest run src/perform/whole.test.ts | 0 | 134 passed (134), 602 s |
| 5-perform | npm run -s perform -- --take whole | 0 | 57 s |
| 6-walk | npm run -s walk -- --inputs out/work/takes/whole.inputs.json | 0 | 30 s |
| 7-take | npm run -s take -- --file out/work/walk/whole.inputs.take.json | 0 | THE SAME: 41158 ticks, d38c3ac0... |
| 8-person-coarse | npx vitest run src/walk/person-coarse.test.ts | 0 | 5 passed (5), 299 s |

The spider's 15 files: flood 4, late 2, legs 2, mercy-person 3, mercy 5, model 8, person 5, rear-feet 3,
rear-limbs 3, rear 3, rows 4, skin 6, table 2, wait 3, spider.test 31: 84 passed of 84.

The three rears, from 4-whole.txt, word for word:
"the whole take: the rear before the lantern from tick 22581: at its last tick it takes 0.81 of his frame's width
as it is drawn; his hands stand at x 0.80, y -4.82 and x -0.91, y -1.10 of his frame (1 is the edge)."
"the whole take: the rear before the lantern from tick 22912: at its last tick it takes 0.81 of his frame's width
as it is drawn; his hands stand at x 0.81, y -4.71 and x -0.91, y -1.11 of his frame (1 is the edge)."
"the whole take: the rear before the lantern from tick 23242: at its last tick it takes 0.81 of his frame's width
as it is drawn; his hands stand at x 0.82, y -4.51 and x -0.89, y -1.14 of his frame (1 is the edge)."
The limit is 0.87; the broken copy of the case reads 0.98, "over 0.87". At batch 193 (e2691123f) the first line
is the same, letter for letter (perform/2026-12-12-whole-test-at-e2691123f/).

The take (7-take.txt): "kept take: THE SAME: 41158 ticks, sum
d38c3ac0fc85b9528ef8a1f5bd880befae784ef724decf4f6046765acea0e9e4, as tools/kept-take.json keeps it".
person-coarse holds the pin the file carries on main: 41158 ticks, inputs b8a368bc4328..., calls f60dd14efed2...,
stood 13e9fa01ad47... (the case "gives the same inputs, the same calls at the device and stands in the same places").

## with-heart-cut-tree-1e25a939e/ (the mend with agent/walk-heart-cut c82a2f2f2 merged, no commit)

Merged without commit on b7de51dae, node tools/parts.mjs, git add parts/PARTS.json; git write-tree before and
after: 1e25a939e18e95e535ac288b38330bcc65b0d716 (0-merge.txt). The merge was ended after (git merge --abort, rc 0).

| step | command | rc | result |
|---|---|---|---|
| 1-perform | npm run -s perform -- --take whole | 0 | 56 s |
| 2-walk | npm run -s walk -- --inputs out/work/takes/whole.inputs.json | 0 | 29 s |
| 3-take | npm run -s take -- --file out/work/walk/whole.inputs.take.json | 0 | THE SAME: 41394 ticks, eeab9203... |
| 4-person-coarse | npx vitest run src/walk/person-coarse.test.ts | 0 | 5 passed (5), 308 s |

The take is the cut's own, to the byte of its sum: "kept take: THE SAME: 41394 ticks, sum
eeab9203f7c7b473936bfbb3081c34805e401ac309279fe1bd1cb00e2124ca8c" (the same sum as on main with the cut, trial
g174's tree 510c4c98d). person-coarse holds the cut's pin: 41394 ticks, inputs a2103fc3ecbb..., calls
43e124927381..., stood ccf626c164da....

The two takes side by side, tick by tick (compare.txt, by n4642-compare.py from one sum for each tick's inputs):
236 ticks added; the inputs are the same through the tick numbered 32625 and first differ at the tick numbered
32626, counting from 0: the 32,627th input. The walk's own report: the roots round the idol cut at tick 32590
on the mend, at 32738 with the cut; 209 table steps in both.

NOT MEASURED HERE: the two differences the note names (17 mm at heart.freed, 32,756 against 32,955; the
thirteenth swing, 12 against 13 ticks). No tool or log of mine gives those two figures. DEDUCED: both takes have
the sums they had before the mend, and both pins of inputs, calls and places hold, so a reading made from those
takes gives what it gave before.
