# The world's line of the five on trial g170's tree

Time: 7:55 AM MT, Dec 12, 2026 (read from the clock). MEASURED on tools_builder's machine, alone, nothing beside it.

Tree id (git write-tree): d0fb789e2a2b32d99fe5496a9dcc1a474e3d26f7, before step 1 and again after step 5.
Made on main d8275c99205ed87537e7d452236290b5787b2c80, clean, by git merge --no-commit --no-ff of, in this order:
agent/scenes-near-wisps f7766083e1c7f3910128a7fd7c46c4379e6fc8b3,
agent/hands-ring 0f7ac82d285d45255a53a33111b139944b858b5f,
agent/scenes-far-heart-walls c09510374ee1b8a30aa29d0a0c1bb153e7165b4f;
then node tools/parts.mjs (rc 0, parts/PARTS.json unchanged), git add parts/PARTS.json. Nothing met.
STATED by the deputy (n4522): the trial's own tree is the same id.

| step | command | rc | seconds | least free, work disk |
|---|---|---|---|---|
| 1 | npm run build | 0 | 28 | 913 MB |
| 2 | npm run -s perform -- --take whole | 0 | 66 | 1,056 MB |
| 3 | npm run -s walk -- --inputs out/work/takes/whole.inputs.json | 0 | 39 | 1,056 MB |
| 4 | npm run -s take -- --file out/work/walk/whole.inputs.take.json | 0 | 3 | 1,056 MB |
| 5 | npm run -s determinism -- --scene world --take (the walk's file) --frames 0,45,90 | 0 | 1,418 | 1,050 MB |

Step 4 and step 5 both: "kept take: THE SAME: 41158 ticks, sum
d38c3ac0fc85b9528ef8a1f5bd880befae784ef724decf4f6046765acea0e9e4, as tools/kept-take.json keeps it".
Step 5: "determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and
out of order". The whole five: 1,554 s (25 min 54 s), 7:28:13 to 7:54:26 AM. Step 5 on Dec 9, on e13d5b16b: 1,009 s.

Told plainly: the built site is 345 MB (703 files). My mail 220 said "at least 416 MB": wrong; 416 MB was what an
ended build had left. A build writes up to 510 MB (the size of public/) before it ends at 345.
Step 5 started 7:30:48 AM (mail 224 said 7:30:46).

Files here: 1-build.txt to 5-determinism.txt (WHO, HEAD, MAIN, the three heads, MERGE_HEAD, TREE ID, FREE, TIME,
COMMAND, the output whole, WALL SECONDS, RC); *.free.txt (both disks each second, from outside the step);
status.txt; determinism.json (the record the line wrote); heavy-steps.txt (figures written before each step);
n4521-run.sh and n4521-chain.sh (what ran them).
