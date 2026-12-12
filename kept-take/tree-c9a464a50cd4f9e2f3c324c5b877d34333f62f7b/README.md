# The world's line of the five on trial g172's tree

Time: 9:55 AM MT, Dec 12, 2026 (read from the clock). MEASURED on tools_builder's machine, alone, no page file beside.

Tree id (git write-tree): c9a464a50cd4f9e2f3c324c5b877d34333f62f7b, before step 1 and again after step 5.
Made on main e2691123fc01d785e133fb59a5d6c33198b864aa (the main clone, detached, clean; nothing pushed to main) by
git merge --no-commit --no-ff of, in this order, the three together:
agent/creatures-spider-rear-place aa13461db09a540450996f7c86b240c11c5fc6a2,
agent/hands-lidform 79203ac476fa92a9c09f93115b5720aeb6c98454,
agent/roomwater-thin-water 2b21255fb3f6b47d972aa267ac998dc9828c35b6;
then node tools/parts.mjs (rc 0, parts/PARTS.json unchanged), git add parts/PARTS.json. Nothing met; 18 files
differ from main (0-merge.txt). Main and the three heads equal git ls-remote at 9:35 AM.

Start line before the build (start-line.txt): work disk free 1,355 MB, the build's peak 510 MB (counted),
difference 845 MB; memory disk free 2,737 MB, peak 0 MB; built sites on the machine: none on the work disk,
/dev/shm/tools-moved/dist-working-1b9ffa497 on the memory disk, 345 MB. Lowest read in the build: 874 MB.

| step | command | rc | seconds | least free, work disk |
|---|---|---|---|---|
| 1 | npm run build | 0 | 7 | 874 MB |
| 2 | npm run -s perform -- --take whole | 0 | 57 | 1,008 MB |
| 3 | npm run -s walk -- --inputs out/work/takes/whole.inputs.json | 0 | 29 | 1,008 MB |
| 4 | npm run -s take -- --file out/work/walk/whole.inputs.take.json | 0 | 2 | 1,008 MB |
| 5 | npm run -s determinism -- --scene world --take (the walk's file) --frames 0,45,90 | 0 | 1,017 | 1,002 MB |

THE TAKE DID NOT MOVE. Step 4 and step 5 both: "kept take: THE SAME: 41158 ticks, sum
d38c3ac0fc85b9528ef8a1f5bd880befae784ef724decf4f6046765acea0e9e4, as tools/kept-take.json keeps it".
Step 5: "determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and
out of order" (run with --name g172). The whole five: 1,112 s (18 min 32 s), 9:36:03 to 9:54:35 AM.
The memory disk stood at 2,737 MB throughout; nothing was written to it.

Files here: 0-merge.txt (the checkout, the merge, the register's command, the tree id, the files that differ);
start-line.txt; 1-build.txt to 5-determinism.txt (WHO, HEAD, MAIN, the three heads, MERGE_HEAD, TREE ID, FREE,
TIME, COMMAND, the output whole, WALL SECONDS, RC); *.free.txt (both disks each second, from outside the step);
status.txt; determinism.json (the record the line wrote); heavy-steps.txt (figures written before each step);
n4577-all.sh, n4577-run.sh and n4577-chain.sh (what ran them).
