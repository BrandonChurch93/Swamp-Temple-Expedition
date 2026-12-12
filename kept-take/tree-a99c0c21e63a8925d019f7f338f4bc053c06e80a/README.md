# The world's line of the five on trial g171's tree

Time: 8:53 AM MT, Dec 12, 2026 (read from the clock). MEASURED on tools_builder's machine, alone, nothing beside it.

Tree id (git write-tree): a99c0c21e63a8925d019f7f338f4bc053c06e80a, before step 1 and again after step 5.
Made on main 1b9ffa497ae222e081f311b3d978131ecf45120b, clean, by git merge --no-commit --no-ff of, in this order,
the four together:
agent/tools-take-held b3f35cffc4bcfcac4afbb6ff8c4652b1dd7419d2,
agent/hands-lidcolour f094c95801670495c72d4f01594f7a055312cd79,
agent/roomwater-churn-place 63780517dc6f0c3d61ea8b346cfb1ad504fd3521,
agent/hero-escape-froth 3c68086737a0e9791dfef2fe9cf3c7a8a38a0c32;
then node tools/parts.mjs (rc 0, parts/PARTS.json unchanged), git add parts/PARTS.json. Nothing met; 14 files
differ from main (0-merge.txt). All four heads equal git ls-remote at 8:33 AM.
STATED by the deputy (n4551): the trial's own tree is the same id.

| step | command | rc | seconds | least free, work disk |
|---|---|---|---|---|
| 1 | npm run build | 0 | 8 | 860 MB |
| 2 | npm run -s perform -- --take whole | 0 | 58 | 1,016 MB |
| 3 | npm run -s walk -- --inputs out/work/takes/whole.inputs.json | 0 | 28 | 1,016 MB |
| 4 | npm run -s take -- --file out/work/walk/whole.inputs.take.json | 0 | 3 | 1,016 MB |
| 5 | npm run -s determinism -- --scene world --take (the walk's file) --frames 0,45,90 | 0 | 1,105 | 1,011 MB |

Step 4 and step 5 both: "kept take: THE SAME: 41158 ticks, sum
d38c3ac0fc85b9528ef8a1f5bd880befae784ef724decf4f6046765acea0e9e4, as tools/kept-take.json keeps it".
Step 5: "determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and
out of order" (run with --name g171). The whole five: 1,202 s (20 min 2 s), 8:33:16 to 8:53:18 AM.
On g170's tree: 1,554 s.

Told plainly: the build fell to 860 MB free, from 1,025 MB; I had forecast about 930 MB. The floor is 600 MB.
The memory disk stood at 3,082 MB throughout; nothing was written to it.

Files here: 0-merge.txt (the merge, the register's command, the tree id, the files that differ);
1-build.txt to 5-determinism.txt (WHO, HEAD, MAIN, the four heads, MERGE_HEAD, TREE ID, FREE, TIME, COMMAND, the
output whole, WALL SECONDS, RC); *.free.txt (both disks each second, from outside the step); status.txt;
determinism.json (the record the line wrote); heavy-steps.txt (figures written before each step);
n4550-all.sh, n4550-run.sh and n4550-chain.sh (what ran them).
