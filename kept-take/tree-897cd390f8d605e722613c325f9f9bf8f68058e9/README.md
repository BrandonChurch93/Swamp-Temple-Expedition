# The world's line of the five on trial g173's tree

Time: 11:21 AM MT, Dec 12, 2026 (read from the clock). MEASURED on tools_builder's machine, alone, nothing beside it.

Tree id (git write-tree): 897cd390f8d605e722613c325f9f9bf8f68058e9, before step 1 and again after step 5.
Made on main 8b1ba72c31efe30036ff50287d7ea91304e948f3 (the main clone, detached, clean; nothing pushed to main) by
git merge --no-commit --no-ff of, in this order, the two together:
agent/deputy-paper-trim f8976154ecc8c52dc5ed46c48163dc39749e1e01,
agent/deputy-revert-195 a7a6ad2365edca7b703777dab32bfbf64c820a44;
then node tools/parts.mjs (rc 0, parts/PARTS.json unchanged), git add parts/PARTS.json. Nothing met; 12 files
differ from main (0-merge.txt). Main and the two heads equal git ls-remote at 11:00 AM.
STATED by the deputy (n4594): the trial's own tree, written at 11:00:38 AM, is the same id (tree-held.txt).

Start line before the build (start-line.txt): work disk free 1,006 MB; the build empties dist/ (346 MB) and then
writes up to 510 MB (counted), so its peak below the free figure is 164 MB and the difference 842 MB; taken
without the emptying, free less 510 is 496 MB, 4 under the lead's 500: I started on the first reading and said
so in mail 235. Lowest read in the build: 838 MB (a fall of 168). Memory disk: 2,737 MB, nothing written.

| step | command | rc | seconds | least free, work disk |
|---|---|---|---|---|
| 1 | npm run build | 0 | 10 | 838 MB |
| 2 | npm run -s perform -- --take whole | 0 | 56 | 1,005 MB |
| 3 | npm run -s walk -- --inputs out/work/takes/whole.inputs.json | 0 | 29 | 1,005 MB |
| 4 | npm run -s take -- --file out/work/walk/whole.inputs.take.json | 0 | 2 | 1,005 MB |
| 5 | npm run -s determinism -- --scene world --take (the walk's file) --frames 0,45,90 | 0 | 1,106 | 1,000 MB |

THE TAKE STANDS. Step 4 and step 5 both: "kept take: THE SAME: 41158 ticks, sum
d38c3ac0fc85b9528ef8a1f5bd880befae784ef724decf4f6046765acea0e9e4, as tools/kept-take.json keeps it".
Step 5: "determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and
out of order" (run with --name g173). The whole five: 1,203 s (20 min 3 s), 11:00:41 to 11:20:44 AM.

Files here: 0-merge.txt (the checkout, the merge, the register's command, the tree id, the files that differ);
start-line.txt; tree-held.txt; 1-build.txt to 5-determinism.txt (WHO, HEAD, MAIN, the two heads, MERGE_HEAD,
TREE ID, FREE, TIME, COMMAND, the output whole, WALL SECONDS, RC); *.free.txt (both disks each second, from
outside the step); status.txt; determinism.json (the record the line wrote); heavy-steps.txt (figures written
before each step); n4592-all.sh, n4592-run.sh and n4592-chain.sh (what ran them).
